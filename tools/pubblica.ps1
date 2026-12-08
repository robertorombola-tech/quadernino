# Carica su GitHub tutti i file dell'app in un solo commit, senza bisogno di git.
# Uso:  powershell -ExecutionPolicy Bypass -File tools\pubblica.ps1 -Repo utente/quadernino -Messaggio "Novità"
param(
  [Parameter(Mandatory = $true)][string]$Repo,
  [string]$Messaggio = "Aggiorna Quadernino"
)
$ErrorActionPreference = 'Stop'
$env:Path += ";C:\Program Files\GitHub CLI"
$root = Split-Path -Parent $PSScriptRoot
$tmp = Join-Path $env:TEMP "quadernino-pubblica"
New-Item -ItemType Directory -Force $tmp | Out-Null

function Invoke-GhJson($method, $path, $obj) {
  $f = Join-Path $tmp "body.json"
  [IO.File]::WriteAllText($f, ($obj | ConvertTo-Json -Depth 10 -Compress), (New-Object Text.UTF8Encoding $false))
  $out = gh api -X $method $path --input $f
  if ($LASTEXITCODE -ne 0) { throw "gh api $method $path non riuscito" }
  return $out | ConvertFrom-Json
}

# file da caricare (stesse esclusioni di .gitignore)
$skip = '^(\.claude|android[\\/]keystore|android[\\/]\.gradle|android[\\/]build|android[\\/]app[\\/]build|android[\\/]app[\\/]src[\\/]main[\\/]assets)([\\/]|$)'
$files = Get-ChildItem -Path $root -Recurse -File -Force | ForEach-Object {
  $rel = $_.FullName.Substring($root.Length + 1)
  if ($rel -notmatch $skip -and $rel -notmatch '\.apk$') { [pscustomobject]@{ Full = $_.FullName; Rel = ($rel -replace '\\', '/') } }
}

$head = gh api "repos/$Repo/git/ref/heads/main" --jq .object.sha
if ($LASTEXITCODE -ne 0) { throw "Non trovo il ramo main di $Repo" }

$tree = @()
foreach ($f in $files) {
  $b64 = [Convert]::ToBase64String([IO.File]::ReadAllBytes($f.Full))
  $blob = Invoke-GhJson POST "repos/$Repo/git/blobs" @{ content = $b64; encoding = 'base64' }
  $tree += @{ path = $f.Rel; mode = '100644'; type = 'blob'; sha = $blob.sha }
  Write-Host "  + $($f.Rel)"
}
$t = Invoke-GhJson POST "repos/$Repo/git/trees" @{ tree = $tree }
$c = Invoke-GhJson POST "repos/$Repo/git/commits" @{ message = $Messaggio; tree = $t.sha; parents = @($head) }
Invoke-GhJson PATCH "repos/$Repo/git/refs/heads/main" @{ sha = $c.sha; force = $false } | Out-Null
Write-Host "Caricati $($files.Count) file. Commit $($c.sha.Substring(0,7))"
