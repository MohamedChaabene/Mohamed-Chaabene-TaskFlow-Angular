# Run in PowerShell:  powershell -ExecutionPolicy Bypass -File .\make_state_TP5.ps1
# Creates TaskFlow_etat_actuel_TP5.md (all source files of TaskFlow) in the project folder.
$root = "C:\Users\maske\Documents\TP_Angular\TaskFlow"
$out  = Join-Path $root "TaskFlow_etat_actuel_TP5.md"
$files = @()
$files += Get-ChildItem -Path (Join-Path $root "src\app") -Recurse -File | Where-Object { $_.Extension -in ".ts",".html",".css" }
$files += Get-Item (Join-Path $root "src\styles.css")
$files += Get-Item (Join-Path $root "package.json")
$files = $files | Sort-Object FullName
$sb = New-Object System.Text.StringBuilder
[void]$sb.AppendLine("# TaskFlow - current state after TP5 + Eya's bonus (auto-generated from my real project)")
[void]$sb.AppendLine("")
[void]$sb.AppendLine("Notes: TP5 done (Supprimer button + status filter bonus included). Default app.spec.ts fails (expects 'Hello, TaskFlow'): known, not mine.")
foreach ($f in $files) {
  $rel = $f.FullName.Substring($root.Length + 1)
  [void]$sb.AppendLine("")
  [void]$sb.AppendLine("## $rel")
  [void]$sb.AppendLine('```' + $f.Extension.TrimStart('.'))
  $c = Get-Content -Raw -Encoding UTF8 $f.FullName
  if ($null -eq $c) { $c = '(empty file)' }
  [void]$sb.AppendLine($c.TrimEnd())
  [void]$sb.AppendLine('```')
}
[System.IO.File]::WriteAllText($out, $sb.ToString(), (New-Object System.Text.UTF8Encoding($false)))
Write-Host "Done: $out"
