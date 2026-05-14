param(
  [string]$WrapperJarUrl = "https://repo.maven.apache.org/maven2/org/apache/maven/wrapper/maven-wrapper/3.3.2/maven-wrapper-3.3.2.jar"
)

$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$backend = Split-Path -Parent $root
$targetDir = Join-Path $backend ".mvn\wrapper"
$targetJar = Join-Path $targetDir "maven-wrapper.jar"

New-Item -ItemType Directory -Force -Path $targetDir | Out-Null

Write-Host "Downloading Maven Wrapper jar..."
Invoke-WebRequest -Uri $WrapperJarUrl -OutFile $targetJar

Write-Host "Saved: $targetJar"

