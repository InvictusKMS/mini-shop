param(
    [string]$RequirementsFile = "requirements"
)

$ErrorActionPreference = "Stop"

$projectRoot = $PSScriptRoot
$requirementsPath = Join-Path $projectRoot $RequirementsFile

if (-not (Test-Path -LiteralPath $requirementsPath)) {
    throw "Requirements file not found: $RequirementsFile"
}

function Read-Requirements {
    param([string]$Path)

    $values = @{}
    foreach ($line in Get-Content -LiteralPath $Path) {
        $trimmed = $line.Trim()
        if (-not $trimmed -or $trimmed.StartsWith("#")) {
            continue
        }

        $parts = $trimmed.Split("=", 2)
        if ($parts.Count -eq 2) {
            $values[$parts[0].Trim()] = $parts[1].Trim()
        }
    }

    return $values
}

function Get-ConfigValue {
    param(
        [hashtable]$Config,
        [string]$Key,
        [string]$DefaultValue
    )

    if ($Config.ContainsKey($Key) -and $null -ne $Config[$Key] -and $Config[$Key] -ne "") {
        return $Config[$Key]
    }

    return $DefaultValue
}

function Get-JavaMajorVersion {
    param([string]$JavaExe)

    $startInfo = New-Object System.Diagnostics.ProcessStartInfo
    $startInfo.FileName = $JavaExe
    $startInfo.Arguments = "-version"
    $startInfo.UseShellExecute = $false
    $startInfo.RedirectStandardOutput = $true
    $startInfo.RedirectStandardError = $true

    $process = [System.Diagnostics.Process]::Start($startInfo)
    $versionOutput = $process.StandardOutput.ReadToEnd() + $process.StandardError.ReadToEnd()
    $process.WaitForExit()

    if ($versionOutput -match '"(?<version>[^"]+)"') {
        $version = $Matches["version"]
        if ($version.StartsWith("1.")) {
            return [int]$version.Split(".")[1]
        }
        return [int]$version.Split(".")[0]
    }

    return $null
}

function Test-JavaHome {
    param(
        [string]$JavaHome,
        [int]$RequiredVersion
    )

    if (-not $JavaHome) {
        return $false
    }

    $javaExe = Join-Path $JavaHome "bin\java.exe"
    if (-not (Test-Path -LiteralPath $javaExe)) {
        return $false
    }

    $majorVersion = Get-JavaMajorVersion -JavaExe $javaExe
    return $majorVersion -ge $RequiredVersion
}

function Get-FirstChildDirectory {
    param([string]$Path)

    if (-not (Test-Path -LiteralPath $Path)) {
        return $null
    }

    $directories = Get-ChildItem -LiteralPath $Path -Directory
    if ($directories.Count -eq 1) {
        return $directories[0].FullName
    }

    return $null
}

function Find-InstalledJavaHome {
    param(
        [int]$RequiredVersion,
        [string]$LocalJavaDir
    )

    $candidates = [System.Collections.Generic.List[string]]::new()

    if ($env:JAVA_HOME) {
        $candidates.Add($env:JAVA_HOME)
    }

    $localExpandedDir = Join-Path $projectRoot $LocalJavaDir
    $localNestedDir = Get-FirstChildDirectory -Path $localExpandedDir
    if ($localNestedDir) {
        $candidates.Add($localNestedDir)
    }
    if (Test-Path -LiteralPath $localExpandedDir) {
        $candidates.Add($localExpandedDir)
    }

    foreach ($pattern in @(
        "C:\Program Files\Eclipse Adoptium\jdk-$RequiredVersion*",
        "C:\Program Files\Java\jdk-$RequiredVersion*",
        "C:\Program Files\Microsoft\jdk-$RequiredVersion*"
    )) {
        Get-ChildItem -Path $pattern -Directory -ErrorAction SilentlyContinue |
            ForEach-Object { $candidates.Add($_.FullName) }
    }

    foreach ($candidate in $candidates | Select-Object -Unique) {
        if (Test-JavaHome -JavaHome $candidate -RequiredVersion $RequiredVersion) {
            return $candidate
        }
    }

    return $null
}

function Install-LocalJava {
    param(
        [int]$RequiredVersion,
        [string]$DownloadUrl,
        [string]$LocalJavaDir
    )

    $downloadDir = Join-Path $projectRoot ".tools\downloads"
    $zipPath = Join-Path $downloadDir "jdk-$RequiredVersion.zip"
    $expandDir = Join-Path $projectRoot $LocalJavaDir

    New-Item -ItemType Directory -Force -Path $downloadDir | Out-Null
    New-Item -ItemType Directory -Force -Path $expandDir | Out-Null

    Write-Host "JDK $RequiredVersion was not found. Downloading a local copy..."
    Invoke-WebRequest -Uri $DownloadUrl -OutFile $zipPath

    Write-Host "Extracting JDK..."
    Expand-Archive -LiteralPath $zipPath -DestinationPath $expandDir -Force

    $javaHome = Get-FirstChildDirectory -Path $expandDir
    if (-not $javaHome) {
        $javaHome = $expandDir
    }

    if (-not (Test-JavaHome -JavaHome $javaHome -RequiredVersion $RequiredVersion)) {
        throw "Unable to prepare JDK $RequiredVersion"
    }

    return $javaHome
}

function Save-JavaHomeHint {
    param([string]$JavaHome)

    [System.IO.File]::WriteAllText((Join-Path $projectRoot ".java-home"), $JavaHome, [System.Text.Encoding]::ASCII)
}

$config = Read-Requirements -Path $requirementsPath

$requiredVersion = [int](Get-ConfigValue -Config $config -Key "java.version" -DefaultValue "17")
$downloadUrl = Get-ConfigValue -Config $config -Key "java.downloadUrl" -DefaultValue "https://api.adoptium.net/v3/binary/latest/17/ga/windows/x64/jdk/hotspot/normal/eclipse?project=jdk"
$localJavaDir = Get-ConfigValue -Config $config -Key "java.localDir" -DefaultValue ".tools\jdk17"
$mavenGoal = Get-ConfigValue -Config $config -Key "maven.goal" -DefaultValue "compile"
$skipTests = (Get-ConfigValue -Config $config -Key "skip.tests" -DefaultValue "true").ToLowerInvariant()

$javaHome = Find-InstalledJavaHome -RequiredVersion $requiredVersion -LocalJavaDir $localJavaDir
if (-not $javaHome) {
    $javaHome = Install-LocalJava -RequiredVersion $requiredVersion -DownloadUrl $downloadUrl -LocalJavaDir $localJavaDir
}

$env:JAVA_HOME = $javaHome
$env:Path = "$javaHome\bin;$env:Path"
Save-JavaHomeHint -JavaHome $javaHome

Write-Host "Using JAVA_HOME=$javaHome"
Write-Host "Checking Java..."
& (Join-Path $javaHome "bin\java.exe") -version

$mavenArgs = @()
if ($skipTests -eq "true") {
    $mavenArgs += "-DskipTests"
}
$mavenArgs += $mavenGoal

Write-Host "Resolving dependencies and verifying the build..."
& (Join-Path $projectRoot "mvnw.cmd") @mavenArgs

if ($LASTEXITCODE -ne 0) {
    throw "Installation failed while running Maven"
}

Write-Host ""
Write-Host "Done."
Write-Host "Run the app with:"
Write-Host '  .\run-java17.cmd'
