# Sync local ArteGroups tree to ~/arte-groups on production.
# Does NOT run docker compose up.
param(
  [string]$HostName = "78.39.51.105",
  [int]$Port = 2238,
  [string]$User = "cluadai",
  [string]$IdentityFile = "$env:USERPROFILE\.ssh\arte_service_ai2",
  [string]$RemotePath = "/home/cluadai/arte-groups"
)

$ErrorActionPreference = "Stop"
$root = Resolve-Path (Join-Path $PSScriptRoot "..")
Set-Location $root

$ssh = @(
  "-i", $IdentityFile,
  "-p", "$Port",
  "-o", "IdentitiesOnly=yes",
  "-o", "BatchMode=yes"
)

Write-Host "Ensuring remote directory..."
ssh @ssh "${User}@${HostName}" "mkdir -p $RemotePath/deploy $RemotePath/docs $RemotePath/web $RemotePath/data $RemotePath/scripts"

$exclude = @(
  "--exclude", ".git",
  "--exclude", "node_modules",
  "--exclude", "web/node_modules",
  "--exclude", "web/.next",
  "--exclude", "graphify-out",
  "--exclude", ".cursor",
  "--exclude", "deploy/.env"
)

# Prefer rsync if available; else tar-over-ssh
$rsync = Get-Command rsync -ErrorAction SilentlyContinue
if ($rsync) {
  rsync -az --delete @exclude -e "ssh -i `"$IdentityFile`" -p $Port -o IdentitiesOnly=yes" ./ "${User}@${HostName}:${RemotePath}/"
} else {
  Write-Host "rsync not found; using tar over ssh"
  $tarArgs = @(
    "--exclude=.git",
    "--exclude=node_modules",
    "--exclude=web/node_modules",
    "--exclude=web/.next",
    "--exclude=graphify-out",
    "--exclude=.cursor",
    "--exclude=deploy/.env",
    "-czf", "-", "."
  )
  & tar @tarArgs | ssh @ssh "${User}@${HostName}" "cd $RemotePath && tar -xzf -"
}

ssh @ssh "${User}@${HostName}" "cd $RemotePath; if [ ! -f deploy/.env ]; then cp deploy/.env.example deploy/.env; echo 'created deploy/.env from example'; fi; ls -la; ls -la web | head"
Write-Host "Sync complete. docker compose up was NOT run."
