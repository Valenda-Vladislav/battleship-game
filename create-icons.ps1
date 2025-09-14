# PowerShell скрипт для создания простых PNG иконок
Add-Type -AssemblyName System.Drawing

function Create-Icon {
    param(
        [int]$Size,
        [string]$FileName
    )
    
    # Создаем bitmap
    $bitmap = New-Object System.Drawing.Bitmap($Size, $Size)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    
    # Настраиваем качество
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $graphics.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAlias
    
    # Фон с градиентом
    $rect = New-Object System.Drawing.Rectangle(0, 0, $Size, $Size)
    $brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush($rect, [System.Drawing.Color]::FromArgb(102, 126, 234), [System.Drawing.Color]::FromArgb(118, 75, 162), 45)
    $graphics.FillRectangle($brush, $rect)
    
    # Корабль
    $shipBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(46, 139, 87))
    $shipSize = $Size * 0.4
    $shipX = ($Size - $shipSize) / 2
    $shipY = $Size * 0.3
    
    # Палубы корабля
    $deckHeight = $Size * 0.05
    $deckWidths = @($shipSize, $shipSize * 0.75, $shipSize * 0.5, $shipSize * 0.25)
    
    for ($i = 0; $i -lt $deckWidths.Length; $i++) {
        $width = $deckWidths[$i]
        $x = $shipX + ($shipSize - $width) / 2
        $y = $shipY + $i * $deckHeight
        $graphics.FillRectangle($shipBrush, $x, $y, $width, $deckHeight)
    }
    
    # Волны
    $wavePen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(135, 206, 235), $Size * 0.02)
    $waveY = $Size * 0.7
    $waveAmplitude = $Size * 0.05
    $waveLength = $Size * 0.1
    
    $points = @()
    for ($x = 0; $x -le $Size; $x += $waveLength) {
        $y = $waveY + [Math]::Sin($x / $waveLength * [Math]::PI * 2) * $waveAmplitude
        $points += New-Object System.Drawing.Point($x, [int]$y)
    }
    
    if ($points.Count -gt 1) {
        $graphics.DrawLines($wavePen, $points)
    }
    
    # Текст
    $font = New-Object System.Drawing.Font("Arial", $Size * 0.08, [System.Drawing.FontStyle]::Bold)
    $textBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
    $textRect = New-Object System.Drawing.RectangleF(0, $Size * 0.8, $Size, $Size * 0.2)
    $format = New-Object System.Drawing.StringFormat
    $format.Alignment = [System.Drawing.StringAlignment]::Center
    $format.LineAlignment = [System.Drawing.StringAlignment]::Center
    
    $graphics.DrawString("МОРСКОЙ БОЙ", $font, $textBrush, $textRect, $format)
    
    # Сохраняем
    $bitmap.Save($FileName, [System.Drawing.Imaging.ImageFormat]::Png)
    
    # Освобождаем ресурсы
    $graphics.Dispose()
    $bitmap.Dispose()
    $brush.Dispose()
    $shipBrush.Dispose()
    $wavePen.Dispose()
    $font.Dispose()
    $textBrush.Dispose()
}

# Создаем иконки
try {
    Create-Icon -Size 192 -FileName "icon-192.png"
    Create-Icon -Size 512 -FileName "icon-512.png"
    Write-Host "Иконки созданы успешно!"
} catch {
    Write-Host "Ошибка создания иконок: $($_.Exception.Message)"
    Write-Host "Создаю простые placeholder иконки..."
    
    # Создаем простые placeholder иконки
    $placeholder192 = New-Object System.Drawing.Bitmap(192, 192)
    $g192 = [System.Drawing.Graphics]::FromImage($placeholder192)
    $g192.FillRectangle([System.Drawing.Brushes]::Blue, 0, 0, 192, 192)
    $g192.DrawString("192", [System.Drawing.SystemFonts]::DefaultFont, [System.Drawing.Brushes]::White, 80, 80)
    $placeholder192.Save("icon-192.png")
    $g192.Dispose()
    $placeholder192.Dispose()
    
    $placeholder512 = New-Object System.Drawing.Bitmap(512, 512)
    $g512 = [System.Drawing.Graphics]::FromImage($placeholder512)
    $g512.FillRectangle([System.Drawing.Brushes]::Blue, 0, 0, 512, 512)
    $g512.DrawString("512", [System.Drawing.SystemFonts]::DefaultFont, [System.Drawing.Brushes]::White, 240, 240)
    $placeholder512.Save("icon-512.png")
    $g512.Dispose()
    $placeholder512.Dispose()
    
    Write-Host "Placeholder иконки созданы!"
}
