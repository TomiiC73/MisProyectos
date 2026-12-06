<#
.SYNOPSIS
  Baja los proyectos levantados con dev-up.ps1 (cada uno con su compose).
  Conserva los volumenes (datos de n8n, bases SQLite); -Volumes los borra.
#>
param(
  [string[]]$Only,
  [switch]$Volumes
)
$ErrorActionPreference = 'Continue'  # docker compose escribe progreso por stderr
$root = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$projects = @(
  @{ id='portafolio';            dir='portfolio-web';                                         url='http://localhost:4000' }
  @{ id='agencias';              dir='Agencias';                                              url='http://localhost:8086' }
  @{ id='bonvino';               dir='BonVino';                                               url='http://localhost:3000' }
  @{ id='hackerbank-fido2';      dir='HackerTech - UTNFRC'; file='docker-compose.local.yml';  url='http://localhost:5000' }
  @{ id='n8n-aeropuertos';       dir='Proyectos n8n/aeropuertos-cierre-rampa-n8n';            url='http://localhost:5680' }
  @{ id='n8n-trivia';            dir='Proyectos n8n/trivia-telegram-n8n';                     url='http://localhost:5681' }
  @{ id='hackerbank-vulnerable'; dir='Banco (Seguridad)'; file='docker-compose.local.yml';    url='http://localhost:5100' }
)
foreach ($p in $projects) {
  if ($Only -and ($Only -notcontains $p.id)) { continue }
  $dir = Join-Path $root $p.dir
  if (-not (Test-Path $dir)) { continue }
  Write-Host "== bajando $($p.id)" -ForegroundColor Cyan
  Push-Location $dir
  try {
    $composeArgs = @('compose')
    if ($p.file) { $composeArgs += @('-f', $p.file) }
    $composeArgs += @('down')
    if ($Volumes) { $composeArgs += '-v' }
    & docker @composeArgs
  } finally { Pop-Location }
}
