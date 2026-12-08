# Shared Wash engine

**Edit the source in `ui/registry/lib/wash-engine/`.** The existing shadcn
`wash-engine` item is unchanged. The synchronization scope is only
`engine.ts` and `variants.ts`. Drafts, recipe storage, CSS, and app wrappers
remain outside this workflow.

From the `ui` checkout, with Node.js and the consumer checkouts available:

```sh
npm run check:wash
npm run check:wash -- --pyospect.com ../pyospect.com --pyonews ../pyonews
# After reviewing drift and deciding to replace the consumer copies:
npm run check:wash -- --write --pyospect.com ../pyospect.com --pyonews ../pyonews
npm run check:wash -- --pyospect.com ../pyospect.com --pyonews ../pyonews
```

Use either consumer flag alone when only one checkout is available; use the
actual checkout roots, not their engine directories. No network, credentials,
or npm dependencies are required by the script. With no consumer flags, a
check verifies the canonical registry mapping, **not cross-repository parity**.
Run the two-consumer check when reviewing changes across the projects. The
script does not commit, publish, or deploy. Keep the corresponding canonical and
consumer changes together for review, and run the consumers' own tests before
release.

A consumer that independently verifies its copy should pin an immutable
`pyospect/ui` commit (full SHA) and compare the source at the two registry
paths. The original matching engine snapshot is
`f17db6c4dd33bb137ed8fbcf1068a0521f7ffb83`; this check does not change the
engine bytes. When updating the engine, advance the pins alongside the
consumer copies, not by dynamically reading `main` during a build.
