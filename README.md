# inbold-ds

Run from the repo root:

```sh
pnpm new <name>                                 # create projects/<name>
pnpm dev [name]                                 # homepage on localhost:4321, projects from 4322 (no name: all)
pnpm ui-debug <name> [mobile|tablet|desktop]    # dev server + UI debug URL
pnpm build <name>                               # type check and build
pnpm preview <name>                             # preview the build
pnpm ship <name> [--dry-run]                    # deploy to Cloudflare Workers
pnpm ship home                                  # deploy the homepage and design systems to inbold-ds.pages.dev
pnpm check                                      # format check and lint
pnpm format                                     # format every project
pnpm sweep <url> [--paths /,/about] [--long]    # screenshot at every width
```
