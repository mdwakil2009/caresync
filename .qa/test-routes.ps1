$ErrorActionPreference = "Stop"
$base = "http://localhost:3000"
$email = "qa-dashboard-test@example.com"
$password = "Test1234!"
$nodeRoot = (Get-Location).Path
$script:pass = 0
$script:fail = 0

function Get-Page {
    param([string]$path, $session, [string]$expect, [string]$expectLoc = "")
    $params = @{ Uri = "$base$path"; UseBasicParsing = $true; MaximumRedirection = 0 }
    if ($session) { $params.WebSession = $session }
    try {
        $r = Invoke-WebRequest @params -ErrorAction Stop
        $status = $r.StatusCode; $body = $r.Content; $loc = $r.Headers["Location"]
    } catch {
        $resp = $_.Exception.Response
        if ($resp) { $status = [int]$resp.StatusCode; $loc = $resp.Headers["Location"]; $body = "" }
        else { $status = 0; $loc = $_.Exception.Message; $body = "" }
    }
    $ok = ($status -eq $expect)
    if ($ok -and $expectLoc) {
        $strip = { param($u) if ($u) { $u -replace "^https?://[^/]+", "" } else { "" } }
        $ok = ((& $strip $loc) -eq (& $strip $expectLoc))
    }
    $marker = ""
    if ($body -and $status -eq 200) {
        foreach ($m in @("Welcome back", "Manage Doctors", "Manage Users", "My Appointments", "Payment History", "Profile Settings", "Earnings & Analytics", "Departments")) {
            if ($body -match [regex]::Escape($m)) { $marker = $m; break }
        }
    }
    $tag = if ($ok) { "PASS" } else { "FAIL" }
    if ($ok) { $script:pass++ } else { $script:fail++ }
    $locText = if ($loc) { " -> $loc" } else { "" }
    $expText = "expect $expect$(if ($expectLoc) { " -> $expectLoc" })"
    Write-Host ("[{0}] {1,-46} {2}{3}  ({4}) [{5}]" -f $tag, $path, $status, $locText, $expText, $marker)
}

function Set-Role([string]$role) { node "$nodeRoot\.qa\set-role.js" $email $role | Out-Null }

Write-Host "=== Sign in ==="
$loginBody = @{ email = $email; password = $password } | ConvertTo-Json
$null = Invoke-WebRequest -Uri "$base/api/auth/sign-in/email" -Method Post -Body $loginBody -ContentType "application/json" -UseBasicParsing -SessionVariable sv
$token = $sv.Cookies.GetCookies($base) | Where-Object { $_.Name -eq "better-auth.session_token" } | Select-Object -First 1
if (-not $token) { Write-Host "NO SESSION"; exit 1 }
$session = $sv
Write-Host "session ok"

Write-Host ""
Write-Host "=== Anonymous ==="
Get-Page "/dashboard" $null 307 "/login"
Get-Page "/dashboard/patient" $null 307 "/login"
Get-Page "/dashboard/operator" $null 307 "/login"
Get-Page "/dashboard/admin" $null 307 "/login"

Write-Host ""
Write-Host "=== Role: User (patient) ==="
Set-Role "User"
Get-Page "/dashboard" $session 307 "$base/dashboard/patient"
Get-Page "/dashboard/patient" $session 200
Get-Page "/dashboard/patient/appointments" $session 200
Get-Page "/dashboard/patient/payments" $session 200
Get-Page "/dashboard/patient/profile" $session 200
Get-Page "/dashboard/patient/saved-specialists" $session 200
Get-Page "/dashboard/operator" $session 307 "$base/dashboard/patient"
Get-Page "/dashboard/admin" $session 307 "$base/dashboard/patient"
Get-Page "/dashboard/admin/doctors" $session 307 "$base/dashboard/patient"

Write-Host ""
Write-Host "=== Role: Operator ==="
Set-Role "Operator"
Get-Page "/dashboard" $session 307 "$base/dashboard/operator"
Get-Page "/dashboard/operator" $session 200
Get-Page "/dashboard/operator/slots" $session 200
Get-Page "/dashboard/operator/schedule" $session 200
Get-Page "/dashboard/operator/patients" $session 200
Get-Page "/dashboard/operator/prescriptions" $session 200
Get-Page "/dashboard/operator/earnings" $session 200
Get-Page "/dashboard/operator/profile" $session 200
Get-Page "/dashboard/patient" $session 307 "$base/dashboard/operator"
Get-Page "/dashboard/admin" $session 307 "$base/dashboard/operator"

Write-Host ""
Write-Host "=== Role: Admin ==="
Set-Role "Admin"
Get-Page "/dashboard" $session 307 "$base/dashboard/admin"
Get-Page "/dashboard/admin" $session 200
Get-Page "/dashboard/admin/doctors" $session 200
Get-Page "/dashboard/admin/users" $session 200
Get-Page "/dashboard/admin/appointments" $session 200
Get-Page "/dashboard/admin/transactions" $session 200
Get-Page "/dashboard/admin/departments" $session 200
Get-Page "/dashboard/admin/analytics" $session 200
Get-Page "/dashboard/admin/doctor-verification" $session 200
Get-Page "/dashboard/admin/profile" $session 200
Get-Page "/dashboard/patient" $session 307 "$base/dashboard/admin"
Get-Page "/dashboard/operator" $session 307 "$base/dashboard/admin"

Write-Host ""
Write-Host "=== Refresh (same cookie again) ==="
Get-Page "/dashboard/admin" $session 200

Write-Host ""
Write-Host "RESULT: pass=$script:pass fail=$script:fail"
if ($script:fail -gt 0) { exit 1 }
