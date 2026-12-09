<#
.SYNOPSIS
  Publica el portafolio y las demos con UN tunel ngrok (Ctrl+C lo corta).
  Primero deben estar levantados: .\dev-up.ps1
  El HackerBank vulnerable no se publica nunca.
.EXAMPLE
  .\ngrok-up.ps1
  .\ngrok-up.ps1 -SoloGateway     # prueba local en http://localhost:4100, sin tunel
#>
param([switch]$SoloGateway)
$ErrorActionPreference = 'Continue'
Push-Location (Join-Path (Split-Path -Parent $PSScriptRoot) 'ngrok')
try { docker compose up -d --force-recreate --wait } finally { Pop-Location }
if ($LASTEXITCODE -ne 0) { Write-Host 'No se pudo levantar el gateway.' -ForegroundColor Red; exit 1 }
if ($SoloGateway) { Write-Host 'Gateway: http://localhost:4100'; exit 0 }
if (-not (Get-Command ngrok -ErrorAction SilentlyContinue)) { Write-Host 'ngrok no esta instalado.' -ForegroundColor Red; exit 1 }
Write-Host 'ATENCION: las demos quedan accesibles desde internet mientras ngrok corra.' -ForegroundColor Yellow
Write-Host 'Compartir la URL "Forwarding" que muestra ngrok.'
ngrok http 4100
