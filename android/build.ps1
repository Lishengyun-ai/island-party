# 在 PowerShell 7 运行。工具目录包含安卓 35 平台、35.0.0 构建工具和 JDK 17。
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
$root = Split-Path -Parent $PSScriptRoot
$tools = Join-Path $root '.android-tools'
$bt = Join-Path $tools 'android-15'
$platform = Join-Path $tools 'android-35/android.jar'
$jdk = (Get-ChildItem -Path "$tools/jdk17*/bin/javac.exe" | Select-Object -First 1).DirectoryName
$keys = Join-Path $root '.android-signing'
$build = Join-Path $PSScriptRoot 'build'
$work = Join-Path $build ([guid]::NewGuid().ToString('N'))
$out = Join-Path $root '团团星球.apk'
function Invoke-IslandBuildTool([string]$program) {
    & $program @args
    if ($LASTEXITCODE -ne 0) { throw "$program exit $LASTEXITCODE" }
}
New-Item -ItemType Directory -Path $keys,"$work/assets","$work/res/drawable-nodpi","$work/classes" -Force | Out-Null
Push-Location $work
try {
    Copy-Item -LiteralPath "$root/icon-192.png" -Destination 'res/drawable-nodpi/island.png'
    $html = Get-Content "$root/index.html" -Raw -Encoding UTF8
    $html = $html -replace '<link rel="(manifest|apple-touch-icon|icon)"[^>]*>', ''
    Set-Content 'assets/index.html' -Value $html -Encoding utf8NoBOM
    foreach ($tag in [regex]::Matches($html,'(?:src|href)="([a-zA-Z0-9_-]+\.(?:js|css))"')) {
        $name = $tag.Groups[1].Value
        $source = if ($name -eq 'app.js') { $PSScriptRoot } else { $root }
        Copy-Item -LiteralPath "$source/$name" -Destination 'assets'
    }
    Copy-Item -LiteralPath "$root/THREE-LICENSE.txt" -Destination 'assets'
    Invoke-IslandBuildTool "$bt/aapt2.exe" compile --dir res -o resources.zip
    Invoke-IslandBuildTool "$bt/aapt2.exe" link -o base.apk --manifest "$PSScriptRoot/AndroidManifest.xml" -I ../../../.android-tools/android-35/android.jar -A assets resources.zip
    Invoke-IslandBuildTool "$jdk/javac.exe" -encoding UTF-8 -source 8 -target 8 -bootclasspath $platform -classpath "$bt/core-lambda-stubs.jar" -d classes "$PSScriptRoot/IslandActivity.java"
    Invoke-IslandBuildTool "$jdk/jar.exe" cf code.jar -C classes .
    Invoke-IslandBuildTool "$jdk/java.exe" -cp "$bt/lib/d8.jar" com.android.tools.r8.D8 --release --min-api 26 --lib $platform --output . code.jar
    $zip = [IO.Compression.ZipFile]::Open("$work/base.apk", 'Update')
    try {
        [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,"$work/classes.dex",'classes.dex','Optimal') | Out-Null
    } finally { $zip.Dispose() }
    Invoke-IslandBuildTool "$bt/zipalign.exe" -f 4 base.apk aligned.apk

    # 密钥沿用同一份。口令由 Windows 当前用户的 DPAPI 加密，禁止将密钥或密文打入应用。
    $store = "$keys/island.p12"
    $passwordFile = "$keys/password.dpapi"
    if (!(Test-Path $passwordFile)) {
        if (Test-Path $store) { throw '已有签名密钥，缺少对应口令。请先恢复口令文件。' }
        $bytes = New-Object byte[] 32
        [Security.Cryptography.RandomNumberGenerator]::Fill($bytes)
        $secret = ConvertTo-SecureString ([Convert]::ToBase64String($bytes)) -AsPlainText -Force
        ConvertFrom-SecureString $secret | Set-Content $passwordFile
    }
    $secret = ConvertTo-SecureString (Get-Content $passwordFile -Raw).Trim()
    $env:ISLAND_SIGN_PASS = [Net.NetworkCredential]::new('', $secret).Password
    if (!(Test-Path $store)) {
        if (Test-Path $out) { throw '缺少原有签名密钥，请先恢复。' }
        Invoke-IslandBuildTool "$jdk/keytool.exe" -genkeypair -alias island -storetype PKCS12 -keystore $store '-storepass:env' ISLAND_SIGN_PASS -keyalg RSA -keysize 3072 -validity 10950 -dname 'CN=Island Party'
    }
    Invoke-IslandBuildTool "$jdk/java.exe" -jar "$bt/lib/apksigner.jar" sign --ks $store --ks-key-alias island --ks-pass env:ISLAND_SIGN_PASS --v4-signing-enabled false --out release.apk aligned.apk
    $env:ISLAND_SIGN_PASS = $null
    Invoke-IslandBuildTool "$jdk/java.exe" -jar "$bt/lib/apksigner.jar" verify --verbose --print-certs release.apk
    Invoke-IslandBuildTool "$bt/zipalign.exe" -c 4 release.apk
    Invoke-IslandBuildTool "$bt/aapt.exe" dump badging release.apk | Select-String '^(package:|application-label:|sdkVersion:|targetSdkVersion:|launchable-activity:|uses-permission:)'
    Copy-Item -LiteralPath release.apk -Destination $out -Force
    Get-FileHash -LiteralPath $out -Algorithm SHA256 | Format-List
} finally {
    $env:ISLAND_SIGN_PASS = $null
    Pop-Location
}

