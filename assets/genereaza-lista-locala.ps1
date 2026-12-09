# Face lista locală a materialelor (assets/lista-locala.js), ca portalul să meargă și deschis de pe laptop (file://).
# Online, portalul citește lista de pe GitHub și nu folosește acest fișier.
# Pornire: dublu-clic pe actualizeaza-lista-locala.bat (din folderul principal), după ce adaugi sau redenumești o lecție.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$list = @()
Get-ChildItem -Path $root -Recurse -File -Include *.html, *.htm |
  Where-Object { $_.FullName -notmatch '\\(\.git|node_modules|assets)\\' } |
  ForEach-Object {
    $rel = $_.FullName.Substring($root.Length + 1) -replace '\\', '/'
    $title = ''
    if ($_.Length -ge 20) {
      $text = [IO.File]::ReadAllText($_.FullName, [Text.Encoding]::UTF8)
      $m = [regex]::Match($text, '<title[^>]*>([^<]*)</title>', 'IgnoreCase')
      if ($m.Success) { $title = ($m.Groups[1].Value -replace '\s+', ' ').Trim() }
    }
    $list += [pscustomobject]@{ path = $rel; size = $_.Length; title = $title }
  }
$list = @($list | Sort-Object path)
$json = ConvertTo-Json -InputObject $list -Compress -Depth 3
$stamp = Get-Date -Format 'dd.MM.yyyy HH:mm'
$js = "/* Generat automat de assets/genereaza-lista-locala.ps1 la $stamp. Nu-l modifica de mână. */`nwindow.PORTAL_LISTA_LOCALA = { generat: `"$stamp`", files: $json };`n"
[IO.File]::WriteAllText((Join-Path $PSScriptRoot 'lista-locala.js'), $js, (New-Object Text.UTF8Encoding $false))
$n = @($list | Where-Object { $_.size -ge 20 -and $_.path -notmatch '(^|/)index\.html?$' }).Count
Write-Host "Gata: lista locală are $n materiale ($stamp)."
