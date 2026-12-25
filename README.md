Temporary Linux proof for https://github.com/openclaw/clawhub/pull/5403.

Real: worker entry point, Bun 1.4.4, ClawScan binary built from the pinned source, the pinned scanner image, Docker, container cleanup, TruffleHog, workspace deletion.
Replaced: the ClawHub backend (in-memory) and the two commands in the container that call a model (canned clean output, plus one root-owned directory).
