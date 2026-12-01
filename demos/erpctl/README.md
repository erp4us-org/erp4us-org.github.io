# Regenerate the erpctl terminal demos

These are real recordings of `erpctl 0.1.0` from application commit
[`9a8be4802dca29f9f779fedaca3da92a9071f028`](https://github.com/erp4us-org/erp4us/tree/9a8be4802dca29f9f779fedaca3da92a9071f028).
For all flags and supported workflows, see the [operator guide at that revision](https://github.com/erp4us-org/erp4us/blob/9a8be4802dca29f9f779fedaca3da92a9071f028/docs/development/erpctl.md)
and `erpctl <command> --help`.

| Implemented commands                                      | Coverage in the recordings                                                 |
| --------------------------------------------------------- | -------------------------------------------------------------------------- |
| `version`, `init`, `config validate`, `config show`       | Initialize and validate a development configuration.                       |
| `doctor`, `status`                                        | Check local prerequisites; distinguish stopped from ready.                 |
| `release validate`, `install`                             | Check a signed manifest and install its digest-pinned images.              |
| `start`, `stop`, `restart`                                | Stop and start the same installation.                                      |
| `backup create`, `list`, `verify`, `restore`              | Create a Master Data backup and verify its integrity.                      |
| `update plan`, `download`, `status`, `install`, `recover` | Plan, prefetch and inspect a signed update while the source stays running. |

The fixture uses the real Master Data image and MongoDB. Its nightly releases
are synthetic, signed with a disposable key and served from a temporary
loopback registry. Both versions use the same Master Data build. Prefetch
doesn't apply an update. The recording doesn't exercise restore or
interrupted update recovery. A `demo` configuration profile is implemented,
but does not start a hosted demo or grant reset rights.

## Requirements

- An isolated Linux amd64 development host with Docker Engine and its Compose
  plugin on the local socket, Python 3, OpenSSL and an operator-owned work area.
- [Charmbracelet VHS](https://github.com/charmbracelet/vhs/releases/tag/v0.12.1)
  0.12.1, [ttyd](https://github.com/tsl0922/ttyd/releases/tag/1.7.7) 1.7.7,
  Chromium/Chrome, DejaVu Sans Mono, FFmpeg with `libvpx-vp9` and `libwebp`, and Gifsicle.
  Put the tools on `PATH`. Keep browser sandboxing enabled where the host
  supports it; use a disposable capture environment if an explicit VHS
  `VHS_NO_SANDBOX=1` override is necessary.
- The reviewed application checkout at the revision above. The CLI and
  Master Data image must come from the same commit.

## Build and record

From the website repository, set `APPLICATION` to a separate checkout at
the recorded application commit:

```sh
APPLICATION=/path/to/erp4us
(
  cd "$APPLICATION" || exit
  cargo build --locked --release -p erpctl --bin erpctl &&
    docker --host unix:///var/run/docker.sock build \
      -f services/master-data/Dockerfile -t erp4us-vhs-master-data:local .
)
```

The guide also describes how to obtain a short-lived, checksum-verified CI
candidate for the same commit. It is not a signed deployment release.

```sh
STAGING=$(mktemp -d)
TMPDIR=/tmp python3 demos/erpctl/regenerate.py \
  --application "$APPLICATION" \
  --erpctl "$APPLICATION/target/release/erpctl" \
  --master-data-image erp4us-vhs-master-data:local \
  --output "$STAGING"
```

The helper reuses the application's integration fixture for the temporary
registry, signatures and identity. Run it only on a daemon you are authorized
to use for this rehearsal. It allocates loopback ports, creates a new Compose
project, seeds one synthetic article, then removes only its project, volumes
and registry. Docker images and build cache can remain. Set `TMPDIR` to a
generic path without names or identifying information; the backup command
prints its bundle path.

VHS runs the commands in the five `.tape` files and captures the output as
it happens. `terminal.tape` supplies a shared theme and viewport. Gifsicle
optimizes the 1200 × 650 GIFs; FFmpeg makes lighter WebM copies for on-demand
playback and lossless still frames for the players. The installation tape
uses 1.25× playback to shorten the wait for readiness. Ports, synthetic IDs
and operation times will vary.

## Review and publish assets

1. Watch each staged GIF and inspect its `.txt` capture for expected output,
   clipped text and sensitive data. The GIFs are standalone downloads; the
   Development → Proof of Concept section starts with still frames. Once
   started, the videos loop until the visitor pauses them.
2. Copy the reviewed `.gif`, `.webm`, and `.webp` files from `STAGING` to
   `public/demos/erpctl/`. Keep the `.txt` captures, test keys and fixture
   data out of Git.
3. If commands changed, update the English and German descriptions and the
   text alternatives in `src/components/TerminalDemos.astro` and `src/i18n/`.
   Update the reviewed source revision and documentation link together.
4. Run the website validation in the root [README](../../README.md).
   Check playback and the command summaries on desktop and mobile, including
   a viewport whose browser requests reduced motion.
