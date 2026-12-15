param(
  [int]$MaxWidth = 720,
  [int]$MaxHeight = 900,
  [ValidateRange(1, 100)]
  [int]$JpegQuality = 82
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

Add-Type -AssemblyName System.Drawing

$productImagesPath = Join-Path $PSScriptRoot '..\assets\products'
$sourceFiles = Get-ChildItem -Path $productImagesPath -File | Where-Object { $_.Extension -in '.png', '.jpg', '.jpeg' }

$jpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() |
  Where-Object { $_.MimeType -eq 'image/jpeg' } |
  Select-Object -First 1

if ($null -eq $jpegCodec) {
  throw 'JPEG encoder not available.'
}

$encoderParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
$encoderParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter(
  [System.Drawing.Imaging.Encoder]::Quality,
  [long]$JpegQuality
)

$background = [System.Drawing.ColorTranslator]::FromHtml('#131720')

foreach ($sourceFile in $sourceFiles) {
  $imageBytes = [System.IO.File]::ReadAllBytes($sourceFile.FullName)
  $memoryStream = New-Object System.IO.MemoryStream(, $imageBytes)
  $sourceImage = [System.Drawing.Image]::FromStream($memoryStream)

  try {
    $scale = [Math]::Min([Math]::Min($MaxWidth / $sourceImage.Width, $MaxHeight / $sourceImage.Height), 1.0)
    $targetWidth = [Math]::Max(1, [int][Math]::Round($sourceImage.Width * $scale))
    $targetHeight = [Math]::Max(1, [int][Math]::Round($sourceImage.Height * $scale))

    $bitmap = New-Object System.Drawing.Bitmap($targetWidth, $targetHeight, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)

    try {
      $graphics.Clear($background)
      $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
      $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
      $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
      $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
      $graphics.DrawImage($sourceImage, 0, 0, $targetWidth, $targetHeight)

      $targetPath = Join-Path $sourceFile.DirectoryName ("{0}.jpg" -f [System.IO.Path]::GetFileNameWithoutExtension($sourceFile.Name))
      $bitmap.Save($targetPath, $jpegCodec, $encoderParams)

      if ($sourceFile.Extension -eq '.png') {
        Remove-Item -LiteralPath $sourceFile.FullName -Force
      }
    }
    finally {
      $graphics.Dispose()
      $bitmap.Dispose()
    }
  }
  finally {
    $sourceImage.Dispose()
    $memoryStream.Dispose()
  }
}

Write-Host "Optimized $($sourceFiles.Count) product images to JPG at ${MaxWidth}x${MaxHeight} max (quality $JpegQuality)."
