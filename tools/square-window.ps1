# Sets the window with the given title to an exact size (default 800 x 800) for screenshots, see README.adoc.
param(
    [string]$TitleLike = '',
    [int]$Size = 800,
    [ValidateSet('outer', 'client')][string]$Measure = 'outer',
    [switch]$List
)

Add-Type @"
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;
public class SquareWindow {
    public delegate bool EnumProc(IntPtr h, IntPtr lParam);
    [DllImport("user32.dll")] static extern bool EnumWindows(EnumProc p, IntPtr lParam);
    [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowText(IntPtr h, StringBuilder s, int max);
    [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
    [DllImport("user32.dll")] public static extern bool GetClientRect(IntPtr h, out RECT r);
    [DllImport("user32.dll")] public static extern bool MoveWindow(IntPtr h, int x, int y, int w, int hh, bool repaint);
    public struct RECT { public int L, T, R, B; }

    public static List<KeyValuePair<IntPtr, string>> VisibleWindows() {
        var result = new List<KeyValuePair<IntPtr, string>>();
        EnumWindows((h, l) => {
            var title = new StringBuilder(256);
            GetWindowText(h, title, 256);
            if (IsWindowVisible(h) && title.Length > 0) {
                result.Add(new KeyValuePair<IntPtr, string>(h, title.ToString()));
            }
            return true;
        }, IntPtr.Zero);
        return result;
    }
}
"@

$windows = [SquareWindow]::VisibleWindows()

if ($List -or $TitleLike -eq '') {
    $windows | ForEach-Object { $_.Value }
    exit 0
}

$match = $windows | Where-Object { $_.Value -like $TitleLike } | Select-Object -First 1
if (-not $match) {
    Write-Error "No visible window with a title like '$TitleLike'. Run with -List to see all titles."
    exit 1
}

$handle = $match.Key
"Window: $($match.Value)"
$outer = New-Object SquareWindow+RECT
$client = New-Object SquareWindow+RECT
[SquareWindow]::GetWindowRect($handle, [ref]$outer) | Out-Null
[SquareWindow]::GetClientRect($handle, [ref]$client) | Out-Null

$outerWidth = $outer.R - $outer.L
$outerHeight = $outer.B - $outer.T
$clientWidth = $client.R - $client.L
$clientHeight = $client.B - $client.T
"Before: outer $outerWidth x $outerHeight, client $clientWidth x $clientHeight"

$borderWidth = $outerWidth - $clientWidth
$borderHeight = $outerHeight - $clientHeight
if ($Measure -eq 'client') {
    $newWidth = $Size + $borderWidth
    $newHeight = $Size + $borderHeight
} else {
    $newWidth = $Size
    $newHeight = $Size
}

[SquareWindow]::MoveWindow($handle, $outer.L, $outer.T, $newWidth, $newHeight, $true) | Out-Null

$after = New-Object SquareWindow+RECT
$afterClient = New-Object SquareWindow+RECT
[SquareWindow]::GetWindowRect($handle, [ref]$after) | Out-Null
[SquareWindow]::GetClientRect($handle, [ref]$afterClient) | Out-Null
"After:  outer $($after.R - $after.L) x $($after.B - $after.T), client $($afterClient.R - $afterClient.L) x $($afterClient.B - $afterClient.T)"
