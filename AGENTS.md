This is using Turborepo and bun as the package manager. Use the package manager
to install and remove dependencies instead of manually editing package.json
files. For example, to add a dependency, run `bun add <dependency-name>` from
the root of the repository or from the specific package directory. To remove a
dependency, run `bun remove <dependency-name>`. This ensures that all necessary
updates to lock files and package metadata are handled correctly.
