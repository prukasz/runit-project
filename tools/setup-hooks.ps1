# Activates repo git hooks (core.hooksPath) in root and every submodule that ships tools/git-hooks/.
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent

foreach ($repo in @($root, (Join-Path $root 'runit-esp'), (Join-Path $root 'runit-app'))) {
    $hooks = Join-Path $repo 'tools\git-hooks'
    if (Test-Path $hooks) {
        git -C $repo config core.hooksPath tools/git-hooks
        $label = if ($repo -eq $root) { 'runit-project (root)' } else { Split-Path $repo -Leaf }
        Write-Host "Enabled hooks in $label -> tools/git-hooks"
    }
}
