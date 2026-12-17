# PowerShell test for POST /api/projects/:id/suggest-dependencies
# Requires a running backend with auth token from login/register

$BackendUrl = "http://localhost:5000"
$ProjectId   = "<uuid-from-create-project-response>"   # replace with actual project ID

# 1. Get auth token (login or register)
$Cred = @{
    email    = "alice@example.com"
    password = "securepass"
}
$Login = Invoke-RestMethod -Method Post -ContentType "application/json" -Body ($Cred | ConvertTo-Json) -Uri "$BackendUrl/api/auth/login"
$Token = $Login.token

# 2. Call the suggest-dependencies endpoint
$Headers = @{
    "Authorization" = "Bearer $Token"
    "Content-Type"  = "application/json"
}
$Body = @{}

$Response = Invoke-RestMethod -Method Post -Headers $Headers -Body ($Body | ConvertTo-Json) -Uri "$BackendUrl/api/projects/$ProjectId/suggest-dependencies" -ErrorAction Stop

Write-Host "Suggestions count: $($Response.suggestions.Count)"
$Response.suggestions | ForEach-Object {
    Write-Host ("  source: " + $_.sourceId + " -> target: " + $_.targetId + " type: " + $_.type + " reason: " + $_.reason)
}
