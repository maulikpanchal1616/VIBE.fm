export interface CardExportData {
  displayName: string;
  avatarUrl: string;
  archetype: string;
  tagline: string;
  auraColors: string[];
  auraNames: string[];
  tags: string[];
  topArtists: string[];
  topGenres: string[];
  topTracks: Array<{ name: string; artists: string[] }>;
  totalMinutes: string;
  streakDays: string;
  peakHour: string;
  peakDay: string;
  diversityScore: string;
  theme: 'nebula' | 'sunset' | 'cyberpunk' | 'minimal';
  cardType: 'personality' | 'artists' | 'tracks' | 'summary';
}

export function exportCardAsPNG(data: CardExportData): Promise<void> {
  return new Promise((resolve, reject) => {
    // Create an offscreen canvas
    const canvas = document.createElement('canvas');
    // Set 2x scale for retina-sharp exports (640x960 resolution)
    canvas.width = 640;
    canvas.height = 960;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error('Could not get 2D context'));
      return;
    }

    // Load fonts and draw
    const draw = async () => {
      try {
        // 1. Draw Base Theme Background
        const baseGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
        if (data.theme === 'nebula') {
          baseGrad.addColorStop(0, '#0f0c1b');
          baseGrad.addColorStop(0.5, '#1e1136');
          baseGrad.addColorStop(1, '#0d0614');
        } else if (data.theme === 'sunset') {
          baseGrad.addColorStop(0, '#1f0b07');
          baseGrad.addColorStop(0.5, '#361710');
          baseGrad.addColorStop(1, '#120401');
        } else if (data.theme === 'cyberpunk') {
          baseGrad.addColorStop(0, '#030a16');
          baseGrad.addColorStop(0.5, '#081d3a');
          baseGrad.addColorStop(1, '#01040a');
        } else {
          // Minimal
          baseGrad.addColorStop(0, '#101012');
          baseGrad.addColorStop(0.5, '#1c1c1f');
          baseGrad.addColorStop(1, '#08080a');
        }
        ctx.fillStyle = baseGrad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // 2. Draw Aura Mesh Gradient (unless minimal theme)
        const accentCol = data.auraColors[0] || '#8B5CF6';
        const secondCol = data.auraColors[1] || '#06B6D4';
        
        if (data.theme !== 'minimal' && data.auraColors.length >= 2) {
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          
          // Draw Blob 1
          const blob1Grad = ctx.createRadialGradient(
            canvas.width * 0.3, canvas.height * 0.4, 20,
            canvas.width * 0.3, canvas.height * 0.4, 280
          );
          blob1Grad.addColorStop(0, accentCol + '33'); // Opacity 0.2
          blob1Grad.addColorStop(1, 'transparent');
          ctx.fillStyle = blob1Grad;
          ctx.beginPath();
          ctx.arc(canvas.width * 0.3, canvas.height * 0.4, 280, 0, Math.PI * 2);
          ctx.fill();

          // Draw Blob 2
          const blob2Grad = ctx.createRadialGradient(
            canvas.width * 0.7, canvas.height * 0.6, 20,
            canvas.width * 0.7, canvas.height * 0.6, 280
          );
          blob2Grad.addColorStop(0, secondCol + '33');
          blob2Grad.addColorStop(1, 'transparent');
          ctx.fillStyle = blob2Grad;
          ctx.beginPath();
          ctx.arc(canvas.width * 0.7, canvas.height * 0.6, 280, 0, Math.PI * 2);
          ctx.fill();

          ctx.restore();
        }

        // 3. Draw Watermark Background
        ctx.save();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.02)';
        ctx.font = '900 80px Outfit, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText('VIBE', canvas.width - 30, 110);
        ctx.restore();

        // 4. Draw Border Frame
        ctx.save();
        if (data.theme === 'nebula') ctx.strokeStyle = 'rgba(139, 92, 246, 0.25)';
        else if (data.theme === 'sunset') ctx.strokeStyle = 'rgba(244, 63, 94, 0.25)';
        else if (data.theme === 'cyberpunk') ctx.strokeStyle = 'rgba(6, 182, 212, 0.3)';
        else ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.lineWidth = 2;
        // Rounded corner border
        ctx.beginPath();
        const framePad = 25;
        const radius = 30;
        ctx.roundRect(framePad, framePad, canvas.width - framePad * 2, canvas.height - framePad * 2, radius);
        ctx.stroke();
        ctx.restore();

        // 5. Draw Header Logo
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 28px Outfit, sans-serif';
        ctx.fillText('Vibe.fm', 55, 75);

        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.font = '600 13px Inter, sans-serif';
        ctx.fillText(data.cardType.toUpperCase() + ' REPORT', 55, 95);

        // 6. Draw User Profile Area
        ctx.save();
        ctx.strokeStyle = accentCol;
        ctx.lineWidth = 2.5;
        ctx.shadowBlur = 10;
        ctx.shadowColor = accentCol;
        ctx.beginPath();
        ctx.arc(80, 170, 24, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Draw avatar inner geometric aesthetic
        ctx.fillStyle = accentCol;
        ctx.beginPath();
        ctx.arc(80, 170, 12, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.font = '700 22px Outfit, sans-serif';
        ctx.fillText(`@${data.displayName.toLowerCase()}`, 120, 170);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.font = '400 13px Inter, sans-serif';
        ctx.fillText('Spotify Power Listener', 120, 188);

        // ====================================================================
        // DYNAMIC CONTENT BY CARD TYPE
        // ====================================================================
        const auraY = 240;
        const auraH = 340;
        const auraX = 55;
        const auraW = canvas.width - 110;

        if (data.cardType === 'personality') {
          // Draw Music DNA Aura Display Frame (Center Area)
          ctx.save();
          ctx.fillStyle = 'rgba(10, 10, 12, 0.5)';
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
          ctx.beginPath();
          ctx.roundRect(auraX, auraY, auraW, auraH, 16);
          ctx.fill();
          ctx.stroke();

          // Draw Liquid Aura Art inside the inner box (Clip to rounded box)
          ctx.beginPath();
          ctx.roundRect(auraX, auraY, auraW, auraH, 16);
          ctx.clip();

          // Mesh inside clipped area
          ctx.globalCompositeOperation = 'screen';
          const innerBlob1 = ctx.createRadialGradient(
            auraX + auraW * 0.4, auraY + auraH * 0.3, 10,
            auraX + auraW * 0.4, auraY + auraH * 0.3, 160
          );
          innerBlob1.addColorStop(0, accentCol + 'dd');
          innerBlob1.addColorStop(1, 'transparent');
          ctx.fillStyle = innerBlob1;
          ctx.beginPath();
          ctx.arc(auraX + auraW * 0.4, auraY + auraH * 0.3, 160, 0, Math.PI * 2);
          ctx.fill();

          const innerBlob2 = ctx.createRadialGradient(
            auraX + auraW * 0.7, auraY + auraH * 0.7, 10,
            auraX + auraW * 0.7, auraY + auraH * 0.7, 160
          );
          innerBlob2.addColorStop(0, secondCol + 'bb');
          innerBlob2.addColorStop(1, 'transparent');
          ctx.fillStyle = innerBlob2;
          ctx.beginPath();
          ctx.arc(auraX + auraW * 0.7, auraY + auraH * 0.7, 160, 0, Math.PI * 2);
          ctx.fill();

          ctx.restore(); // Stop clipping

          // Draw Archetype
          ctx.save();
          ctx.fillStyle = '#ffffff';
          ctx.font = '900 32px Outfit, sans-serif';
          ctx.fillText(data.archetype.toUpperCase(), auraX + 24, auraY + auraH - 75);

          ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
          ctx.font = '500 13px Inter, sans-serif';
          ctx.fillText(data.auraNames.join(' + ').toUpperCase(), auraX + 24, auraY + auraH - 115);

          ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
          ctx.font = '400 13px Inter, sans-serif';
          const tagline = data.tagline;
          if (tagline.length > 50) {
            ctx.fillText(tagline.slice(0, 48) + '...', auraX + 24, auraY + auraH - 45);
          } else {
            ctx.fillText(tagline, auraX + 24, auraY + auraH - 45);
          }
          ctx.restore();

        } else if (data.cardType === 'artists') {
          // Draw Top Artists Screen
          ctx.save();
          ctx.fillStyle = 'rgba(10, 10, 12, 0.5)';
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
          ctx.beginPath();
          ctx.roundRect(auraX, auraY, auraW, auraH, 16);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.font = '800 22px Outfit, sans-serif';
          ctx.fillText('HEAVY AFFINITY ARTISTS', auraX + 24, auraY + 40);

          data.topArtists.slice(0, 5).forEach((art, i) => {
            const itemY = auraY + 80 + (i * 48);
            
            // Draw rank digit
            ctx.fillStyle = accentCol;
            ctx.font = '900 18px Outfit, sans-serif';
            ctx.fillText(`#${i+1}`, auraX + 24, itemY + 18);

            // Draw artist name
            ctx.fillStyle = '#ffffff';
            ctx.font = '700 16px Inter, sans-serif';
            ctx.fillText(art, auraX + 65, itemY + 16);

            // Draw status tags
            ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
            ctx.font = '400 11px Inter, sans-serif';
            ctx.fillText(data.topGenres[i] || 'Vibe Heavy Rotation', auraX + 65, itemY + 32);
          });
          ctx.restore();

        } else if (data.cardType === 'tracks') {
          // Draw Top Tracks Screen
          ctx.save();
          ctx.fillStyle = 'rgba(10, 10, 12, 0.5)';
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
          ctx.beginPath();
          ctx.roundRect(auraX, auraY, auraW, auraH, 16);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.font = '800 22px Outfit, sans-serif';
          ctx.fillText('MOST REPEATED TRACKS', auraX + 24, auraY + 40);

          data.topTracks.slice(0, 5).forEach((track, i) => {
            const itemY = auraY + 80 + (i * 48);
            
            // Draw rank digit
            ctx.fillStyle = secondCol;
            ctx.font = '900 18px Outfit, sans-serif';
            ctx.fillText(`#${i+1}`, auraX + 24, itemY + 18);

            // Draw track name
            ctx.fillStyle = '#ffffff';
            ctx.font = '700 15px Inter, sans-serif';
            const name = track.name.length > 25 ? track.name.slice(0, 24) + '...' : track.name;
            ctx.fillText(name, auraX + 65, itemY + 16);

            // Draw artists list
            ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
            ctx.font = '400 11px Inter, sans-serif';
            const artists = track.artists.join(', ');
            ctx.fillText(artists.length > 30 ? artists.slice(0, 28) + '...' : artists, auraX + 65, itemY + 32);
          });
          ctx.restore();

        } else {
          // Draw Listening Summary Screen
          ctx.save();
          ctx.fillStyle = 'rgba(10, 10, 12, 0.5)';
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
          ctx.beginPath();
          ctx.roundRect(auraX, auraY, auraW, auraH, 16);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.font = '800 22px Outfit, sans-serif';
          ctx.fillText('LISTENING footprint', auraX + 24, auraY + 40);

          const summaryMetrics = [
            { label: 'MINUTES SYNCED', val: `${data.totalMinutes} MINS`, color: accentCol },
            { label: 'PEAK ACTIVE HOUR', val: data.peakHour, color: secondCol },
            { label: 'PEAK ACTIVE DAY', val: data.peakDay, color: '#F59E0B' },
            { label: 'GENRE DIVERSITY', val: `${data.diversityScore}%`, color: '#10B981' }
          ];

          summaryMetrics.forEach((metric, i) => {
            const itemY = auraY + 80 + (i * 60);

            // Label
            ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
            ctx.font = '600 11px Inter, sans-serif';
            ctx.fillText(metric.label, auraX + 24, itemY + 12);

            // Value
            ctx.fillStyle = metric.color;
            ctx.font = '800 20px Outfit, sans-serif';
            ctx.fillText(metric.val, auraX + 24, itemY + 36);
          });
          ctx.restore();
        }

        // 8. Bottom Stats & Metadata section (Standard on all cards)
        const statsY = 620;
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.font = '600 11px Inter, sans-serif';
        ctx.fillText('LISTENING MINUTES', 55, statsY);
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 20px Outfit, sans-serif';
        ctx.fillText(`${data.totalMinutes} MINS`, 55, statsY + 24);

        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.font = '600 11px Inter, sans-serif';
        ctx.fillText('CORE STYLE', 280, statsY);
        ctx.fillStyle = accentCol;
        ctx.font = '700 20px Outfit, sans-serif';
        ctx.fillText((data.topGenres[0] || 'Synthwave').toUpperCase(), 280, statsY + 24);

        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.font = '600 11px Inter, sans-serif';
        ctx.fillText('ACTIVE STREAK', 475, statsY);
        ctx.fillStyle = secondCol;
        ctx.font = '700 20px Outfit, sans-serif';
        ctx.fillText(`${data.streakDays} DAYS`, 475, statsY + 24);

        // 9. Draw Personality Tags (Pills)
        const tagsY = 740;
        ctx.save();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.font = '600 12px Inter, sans-serif';
        
        let startX = 55;
        data.tags.slice(0, 3).forEach(tag => {
          const textWidth = ctx.measureText(`#${tag.toUpperCase()}`).width;
          const padW = 12;
          
          ctx.beginPath();
          ctx.roundRect(startX, tagsY, textWidth + padW * 2, 26, 999);
          ctx.fill();
          ctx.stroke();
          
          ctx.fillStyle = '#ffffff';
          ctx.fillText(`#${tag.toUpperCase()}`, startX + padW, tagsY + 17);
          
          ctx.fillStyle = 'rgba(255, 255, 255, 0.04)'; // reset fill
          startX += textWidth + padW * 2 + 10;
        });
        ctx.restore();

        // 10. Draw Footer Branding, Futuristic DNA Barcode
        const footerY = 860;
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.font = '500 12px Inter, sans-serif';
        ctx.fillText('VIBE.FM - UNDERSTAND YOUR MUSIC IDENTITY', 55, footerY);
        ctx.fillText('OAUTH CERTIFIED / STATS VERIFIED', 55, footerY + 18);

        // Draw Sci-Fi Barcode
        ctx.save();
        ctx.fillStyle = accentCol;
        ctx.shadowBlur = 8;
        ctx.shadowColor = accentCol;
        
        let barX = canvas.width - 150;
        const barcodeH = 30;
        
        const barcodePattern = [2, 1, 4, 1, 2, 3, 1, 4, 2, 1, 3, 2, 1, 2, 4, 1, 2];
        let curX = barX;
        barcodePattern.forEach((w, idx) => {
          ctx.fillStyle = idx % 2 === 0 ? accentCol : 'rgba(255,255,255,0.05)';
          ctx.fillRect(curX, footerY - 10, w * 1.5, barcodeH);
          curX += w * 1.5 + 1;
        });
        
        ctx.restore();

        // 11. Trigger Download
        const dataUrl = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.download = `${data.displayName.toLowerCase()}_vibe_${data.cardType}_card.png`;
        link.href = dataUrl;
        link.click();
        
        resolve();
      } catch (err) {
        reject(err);
      }
    };

    setTimeout(draw, 100);
  });
}
