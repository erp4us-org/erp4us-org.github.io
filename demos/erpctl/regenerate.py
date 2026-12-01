"""Prepare a disposable erpctl fixture, run its VHS tapes, and optimize the media."""

import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory
import urllib.request


HERE = Path(__file__).resolve().parent
RECORDINGS = {
    "configure": ("Deployment configuration is valid", "local Docker access are ready"),
    "install": (r"digest matched; signature verified", r"installed: 0\.2\.0-nightly\.1 on 127\.0\.0\.1:"),
    "readiness": ("loopback endpoint not ready", "loopback endpoint ready"),
    "backup": ("Backup created at", r"Backup [0-9a-f-]+ verified"),
    "update": ("Downloaded images for", "Last download succeeded"),
}


def manifests(proof, work, registry, image):
    manifest = json.loads(proof.FIXTURE.read_text())
    repository, digest = proof.publish_image(registry, "master-data", image)
    master_data = manifest["images"][0]
    master_data.update(repository=repository, digest=digest)
    manifest["images"].append({
        "service": "mongo", "service_version": "8.0.38",
        "repository": "docker.io/library/mongo", "digest": proof.MONGO_DIGEST,
    })
    proof.command("openssl", "genpkey", "-algorithm", "Ed25519", "-out", work / "key.pem")
    proof.command(
        "openssl", "pkey", "-in", work / "key.pem", "-pubout",
        "-outform", "DER", "-out", work / "public.der",
    )
    release_args = proof.sign_release(work, "release", manifest)
    repository, digest = proof.publish_image(registry, "master-data-candidate", image)
    candidate = {
        **manifest,
        "platform_version": "0.2.0-nightly.2",
        "images": [
            {**master_data, "repository": repository, "digest": digest},
            manifest["images"][1],
        ],
        "upgrade_paths": [{"from": manifest["platform_version"], "migration": "none"}],
    }
    proof.sign_release(work, "candidate", candidate)
    return release_args[-1], manifest["platform_version"]


def render(work, env, name):
    (work / f"{name}.txt").touch()
    subprocess.run(
        ["vhs", f"{name}.tape"], cwd=work, env=env, umask=0o022, check=True, timeout=180,
    )
    transcript = (work / f"{name}.txt").read_text()
    for expected in RECORDINGS[name]:
        if not re.search(expected, transcript):
            raise RuntimeError(f"{name}.tape did not capture: {expected}")
    if "erpctl: " in transcript:
        raise RuntimeError(f"{name}.tape captured a CLI error")
    if env["RELEASE_KEY"] in transcript or re.search(r"/home/|/Users/|eyJ[\w-]+\.[\w-]+\.", transcript):
        raise RuntimeError(f"{name}.tape captured an unexpected value")
    subprocess.run(
        ["gifsicle", "-O3", "--no-loopcount", "-o", f"{name}.gif", f"{name}.raw.gif"],
        cwd=work, check=True,
    )
    subprocess.run(
        ["ffmpeg", "-v", "error", "-ignore_loop", "1", "-i", f"{name}.gif",
         "-vf", "fps=16,format=yuv420p", "-an", "-c:v", "libvpx-vp9",
         "-b:v", "0", "-crf", "34", "-g", "240", "-row-mt", "1", f"{name}.webm"],
        cwd=work, check=True,
    )
    subprocess.run(
        ["ffmpeg", "-v", "error", "-i", f"{name}.png", "-c:v",
         "libwebp", "-lossless", "1", "-preset", "text", f"{name}.webp"],
        cwd=work, check=True,
    )


def seed_article(proof, port, bearer):
    origin = f"http://127.0.0.1:{port}"
    headers = {
        "Authorization": "Bearer " + bearer,
        "Content-Type": "application/json",
        "X-Erp4us-Tenant": proof.TENANT,
        "X-Erp4us-Organization": proof.ORGANIZATION,
    }
    request = urllib.request.Request(
        f"{origin}/v1/articles:register",
        data=b'{"sku":"TERMINAL-DEMO","name":"Synthetic terminal demo article"}',
        headers=headers,
    )
    with urllib.request.urlopen(request, timeout=5) as response:
        article = json.load(response)
        location = response.headers["Location"]
    return urllib.request.Request(origin + location, headers=headers), article


def record_all(proof, work, cli, image):
    root = work / "dev"
    local = (cli, "--root", root, "--output", "json")
    identity = json.loads(proof.command(*local, "init", "--profile", "development"))
    project = "erp4us-" + identity["deployment_id"].replace("-", "")
    bearer = proof.identity_fixture(root)
    proof.docker("pull", f"docker.io/library/mongo@{proof.MONGO_DIGEST}")
    registry = proof.docker("run", "--detach", "--rm", "-p", "127.0.0.1::5000", proof.REGISTRY)
    try:
        address = proof.docker("port", registry, "5000/tcp")
        proof.registry_ready(address)
        key, version = manifests(proof, work, address, image)
        port = proof.available_port()
        (work / "home").mkdir()
        (work / "bin").mkdir()
        (work / "bin" / "erpctl").symlink_to(cli)
        env = {
            "PATH": f"{work / 'bin'}:{os.environ['PATH']}",
            "HOME": str(work / "home"),
            "TMPDIR": str(work),
            "LANG": "C.UTF-8",
            "PS1": r"\[\e[36m\]$ \[\e[0m\]",
            "RELEASE_KEY": key,
            "RELEASE_SHA": hashlib.sha256((work / "release.json").read_bytes()).hexdigest(),
            "DEMO_PORT": port,
            "INSTALLED_VERSION": version,
        }
        if os.environ.get("VHS_NO_SANDBOX"):
            env["VHS_NO_SANDBOX"] = os.environ["VHS_NO_SANDBOX"]
        for tape in HERE.glob("*.tape"):
            shutil.copyfile(tape, work / tape.name)

        render(work, env, "configure")
        render(work, env, "install")
        lookup, article = seed_article(proof, port, bearer)
        for name in ("readiness", "backup", "update"):
            render(work, env, name)
        installed = json.loads(proof.command(*local, "status", "--require-ready"))["install"]
        if installed["platform_version"] != version:
            raise RuntimeError("The prefetched release must not replace the installed version")
        with urllib.request.urlopen(lookup, timeout=5) as response:
            if json.load(response) != article:
                raise RuntimeError("The synthetic article did not survive the lifecycle and backup")
    finally:
        try:
            proof.remove_deployment(root, project)
        finally:
            proof.docker("stop", registry)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--application", type=Path, required=True, help="reviewed application checkout")
    parser.add_argument("--erpctl", type=Path, required=True, help="binary built from the same commit")
    parser.add_argument("--master-data-image", required=True, help="image built from the same commit")
    parser.add_argument("--output", type=Path, required=True, help="staging directory for generated files")
    args = parser.parse_args()
    for program in ("bash", "docker", "openssl", "vhs", "ttyd", "ffmpeg", "gifsicle"):
        if not shutil.which(program):
            parser.error(f"{program} must be on PATH")
    cli = args.erpctl.resolve(strict=True)
    if not os.access(cli, os.X_OK):
        parser.error("--erpctl must be executable")

    sys.path.insert(0, str(args.application.resolve(strict=True) / "tests" / "integration"))
    import erpctl_install as proof

    with TemporaryDirectory(prefix="vhs-") as directory:
        work = Path(directory)
        record_all(proof, work, cli, args.master_data_image)
        args.output.mkdir(parents=True, exist_ok=True)
        for name in RECORDINGS:
            for extension in ("gif", "webm", "webp", "txt"):
                media = work / f"{name}.{extension}"
                shutil.copyfile(media, args.output / media.name)


if __name__ == "__main__":
    main()
