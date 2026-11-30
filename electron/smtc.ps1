param(
    [string]$Action = "status",
    [long]$SeekMs = 0
)

$ErrorActionPreference = "SilentlyContinue"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8
Add-Type -AssemblyName System.Runtime.WindowsRuntime

$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
    $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
})[0]

$asTaskBool = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
    $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
})[0]

Function Await($WinRtTask, $ResultType) {
    $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
    $netTask = $asTask.Invoke($null, @($WinRtTask))
    $netTask.Wait(3000) | Out-Null
    $netTask.Result
}

$null = [Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager, Windows.Media.Control, ContentType=WindowsRuntime]
$null = [Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties, Windows.Media.Control, ContentType=WindowsRuntime]
$null = [Windows.Storage.Streams.DataReader, Windows.Storage.Streams, ContentType=WindowsRuntime]

$mgr = Await ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager]::RequestAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager])
if ($null -eq $mgr) {
    Write-Output '{"found":false}'
    exit 0
}

$sessions = $mgr.GetSessions()
if ($null -eq $sessions -or $sessions.Count -eq 0) {
    Write-Output '{"found":false}'
    exit 0
}

# Prefer Spotify session if present, otherwise current session
$target = $null
foreach ($s in $sessions) {
    if ($s.SourceAppUserModelId -match "Spotify") {
        $target = $s
        break
    }
}
if ($null -eq $target) {
    $target = $mgr.GetCurrentSession()
}
if ($null -eq $target) {
    $target = $sessions[0]
}

if ($Action -eq "playpause") {
    $null = Await ($target.TryTogglePlayPauseAsync()) ([bool])
    Write-Output '{"ok":true}'
    exit 0
}
if ($Action -eq "next") {
    $null = Await ($target.TrySkipNextAsync()) ([bool])
    Write-Output '{"ok":true}'
    exit 0
}
if ($Action -eq "prev") {
    $null = Await ($target.TrySkipPreviousAsync()) ([bool])
    Write-Output '{"ok":true}'
    exit 0
}
if ($Action -eq "seek") {
    # WinRT expects 100-nanosecond ticks
    [long]$ticks = $SeekMs * 10000
    $null = Await ($target.TryChangePlaybackPositionAsync($ticks)) ([bool])
    Write-Output '{"ok":true}'
    exit 0
}

$info = Await ($target.TryGetMediaPropertiesAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties])
if ($null -eq $info -or [string]::IsNullOrWhiteSpace($info.Title)) {
    Write-Output '{"found":false}'
    exit 0
}
$pb = $target.GetPlaybackInfo()
$tl = $target.GetTimelineProperties()

$isPlaying = ($pb.PlaybackStatus.ToString() -eq "Playing")
[long]$posMs = [Math]::Max(0, [Math]::Round($tl.Position.TotalMilliseconds))
[long]$durMs = [Math]::Max(0, [Math]::Round($tl.EndTime.TotalMilliseconds))

# Account for elapsed time since LastUpdatedTime when actively playing
if ($isPlaying -and $tl.LastUpdatedTime) {
    $elapsedMs = ([DateTimeOffset]::UtcNow - $tl.LastUpdatedTime).TotalMilliseconds
    if ($elapsedMs -gt 0 -and $elapsedMs -lt 600000) {
        $posMs = [Math]::Min($durMs, [long]($posMs + $elapsedMs))
    }
}

$thumbBase64 = ""
if ($null -ne $info.Thumbnail) {
    try {
        $stream = Await ($info.Thumbnail.OpenReadAsync()) ([Windows.Storage.Streams.IRandomAccessStreamWithContentType])
        if ($null -ne $stream -and $stream.Size -gt 0 -and $stream.Size -lt 2097152) {
            $reader = New-Object Windows.Storage.Streams.DataReader($stream.GetInputStreamAt(0))
            $loaded = Await ($reader.LoadAsync([uint32]$stream.Size)) ([uint32])
            $bytes = New-Object byte[] $loaded
            $reader.ReadBytes($bytes)
            $thumbBase64 = [Convert]::ToBase64String($bytes)
            $reader.Dispose()
            $stream.Dispose()
        }
    } catch {}
}

$result = @{
    found = $true
    sourceAppId = [string]$target.SourceAppUserModelId
    title = [string]$info.Title
    artist = [string]$info.Artist
    album = [string]$info.AlbumTitle
    isPlaying = [bool]$isPlaying
    positionMs = $posMs
    durationMs = $durMs
    thumbnailBase64 = $thumbBase64
}

$result | ConvertTo-Json -Compress
