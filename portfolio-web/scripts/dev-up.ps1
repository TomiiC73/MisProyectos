<#
.SYNOPSIS
  Levanta el portafolio y los proyectos, cada uno con SU propio docker compose.
.EXAMPLE
  .\dev-up.ps1                       # portafolio + todos los proyectos (salvo el vulnerable)
  .\dev-up.ps1 -Only portafolio,bonvino
  .\dev-up.ps1 -Skip n8n-aeropuertos,n8n-trivia
  .\dev-up.ps1 -IncludeVulnerable    # suma el HackerBank vulnerable (solo 127.0.0.1)
#>
param(
  [string[]]$Only,
  [string[]]$Skip,
  [switch]$IncludeVulnerable
)
$ErrorActionPreference = 'Continue'  # docker compose escribe progreso por stderr
$root = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)   # carpeta Proyectos

# id, carpeta, archivo compose (opcional), URL local
$projects = @(
  @{ id='portafolio';            dir='portfolio-web';                                         url='http://localhost:4000' }
  @{ id='agencias';              dir='Agencias';                                              url='http://localhost:8086' }
  @{ id='bonvino';               dir='BonVino';                                               url='http://localhost:3000' }
  @{ id='hackerbank-fido2';      dir='HackerTech - UTNFRC'; file='docker-compose.local.yml';  url='http://localhost:5000' }
  @{ id='n8n-aeropuertos';       dir='Proyectos n8n/aeropuertos-cierre-rampa-n8n';            url='http://localhost:5680' }
  @{ id='n8n-trivia';            dir='Proyectos n8n/trivia-telegram-n8n';                     url='http://localhost:5681' }
  @{ id='hackerbank-vulnerable'; dir='Banco (Seguridad)'; file='docker-compose.local.yml';    url='http://localhost:5100'; opt=$true }
)

docker info *> $null
if ($LASTEXITCODE -ne 0) { Write-Host 'Docker no esta corriendo. Abri Docker Desktop y reintenta.' -ForegroundColor Red; exit 1 }

$results = @()
foreach ($p in $projects) {
  if ($Only -and ($Only -notcontains $p.id)) { continue }
  if ($Skip -and ($Skip -contains $p.id)) { continue }
  if ($p.opt -and -not $IncludeVulnerable -and -not ($Only -contains $p.id)) {
    Write-Host "-- $($p.id): omitido (vulnerable a proposito; usa -IncludeVulnerable)" -ForegroundColor DarkYellow
    continue
  }
  $dir = Join-Path $root $p.dir
  if (-not (Test-Path $dir)) { Write-Host "-- $($p.id): carpeta no encontrada ($($p.dir))" -ForegroundColor Red; $results += [pscustomobject]@{ Proyecto=$p.id; Estado='SIN CARPETA'; URL='-' }; continue }
  Write-Host "== $($p.id)" -ForegroundColor Cyan
  Push-Location $dir
  try {
    $composeArgs = @('compose')
    if ($p.file) { $composeArgs += @('-f', $p.file) }
    $composeArgs += @('up', '-d', '--build')
    & docker @composeArgs
    $estado = if ($LASTEXITCODE -eq 0) { 'OK' } else { "ERROR ($LASTEXITCODE)" }
  } finally { Pop-Location }
  $results += [pscustomobject]@{ Proyecto=$p.id; Estado=$estado; URL=$p.url }
}
Write-Host ''
$results | Format-Table -AutoSize
Write-Host 'Todo escucha solo en 127.0.0.1. Para bajar todo: .\dev-down.ps1'
