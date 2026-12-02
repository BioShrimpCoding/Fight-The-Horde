(function (root) {
  const { isInWorldView } = root.FTHViewport;
  const { hasEnemyEffect, frostfallAuraRadius, radioactiveAuraRadius, sectorOneBossAuraRadius, sectorTwoBossAuraRadius,
    sectorThreeBossAuraRadius, blackrootBossBrambleLength, blackrootBossBrambleRadius, nullBossLaneLength,
    nullBossLaneWidth, deadStarBossAuraRadius } = root.FTHEnemyCatalog;

  function isEnemyInWorldView(view, enemy) {
    const label = `${enemy.family} // ${enemy.variant}`;
    let radius = Math.max(Math.SQRT2 * (enemy.r + 10) + 4, enemy.r + 36, label.length * 6 + 8, 100);
    if (hasEnemyEffect(enemy, 'slow-aura')) radius = Math.max(radius, frostfallAuraRadius + 4);
    if (enemy.effect === 'thunder-boss-aura') radius = Math.max(radius, sectorTwoBossAuraRadius + 4);
    if (enemy.effect === 'gravity-boss-aura') radius = Math.max(radius, sectorThreeBossAuraRadius + 4);
    if (enemy.effect === 'blackroot-boss-brambles') radius = Math.max(radius, enemy.r + blackrootBossBrambleLength + blackrootBossBrambleRadius + 4);
    if (enemy.effect === 'null-boss-lane' && (enemy.nullLaneTimer > 0 || enemy.nullSpikesTimer > 0)) {
      radius = Math.max(radius, Math.hypot(nullBossLaneLength, nullBossLaneWidth / 2 + 16) + 4);
    }
    if (enemy.voidStalker || enemy.foreman) {
      if (enemy.huntState === 'windup' || enemy.moveState === 'windup'
          || enemy.huntState === 'impact' || enemy.moveState === 'impact') {
        radius = Math.max(radius, 1100 + enemy.r);
        if (enemy.zones?.some(zone => isInWorldView(view, zone.x, zone.y,
          (zone.radius || Math.hypot(zone.w, zone.h) / 2) + 4))) return true;
      }
      if (enemy.waveGates?.some(gate => isInWorldView(view, gate.x, gate.y, 46))) return true;
    }
    return isInWorldView(view, enemy.x, enemy.y, radius);
  }

  function drawEnemies(ctx, enemies, player, { camX, camY, view }, inDungeon) {
    const visibleEnemies = inDungeon ? enemies : enemies.filter(enemy => isEnemyInWorldView(view, enemy));

    ctx.save();
    ctx.translate(-camX, -camY);
    ctx.textAlign = 'center';

    for (const enemy of visibleEnemies) {
      if (!enemy.voidWorm && !enemy.voidWalker && !enemy.voidStalker && !enemy.foreman) drawStandardEnemy(ctx, enemy, player);
    }

    for (const enemy of visibleEnemies) {
      if (enemy.voidWorm) drawVoidWorm(ctx, enemy, player);
    }

    for (const enemy of visibleEnemies) {
      if (enemy.voidStalker || enemy.foreman) drawEpilogueBoss(ctx, enemy, player);
    }

    for (const enemy of visibleEnemies) {
      if (enemy.voidWalker) drawVoidWalker(ctx, enemy);
    }

    visibleEnemies.forEach(enemy => {
      if (enemy.maxHp > 1) return;
      ctx.fillStyle = '#17131a';
      ctx.fillRect(enemy.x - enemy.r, enemy.y - enemy.r - 9, enemy.r * 2, 3);
      ctx.fillStyle = enemy.color;
      ctx.fillRect(enemy.x - enemy.r, enemy.y - enemy.r - 9, enemy.r * 2 * Math.max(0, enemy.hp / Math.max(enemy.maxHp, 1)), 3);
    });

    visibleEnemies.forEach(enemy => {
      if (!(enemy.burnTimer > 0) || enemy.defeated) return;
      ctx.strokeStyle = '#ff865c';
      ctx.lineWidth = 3;
      ctx.globalAlpha = .8;
      ctx.beginPath();
      ctx.arc(enemy.x, enemy.y, enemy.r + 10, 0, Math.PI * 2);
      ctx.stroke();
    });
    visibleEnemies.forEach(enemy => {
      if (!(enemy.radiationTimer > 0) || enemy.defeated) return;
      ctx.strokeStyle = '#ff263f';
      ctx.lineWidth = 2;
      ctx.globalAlpha = .8;
      ctx.beginPath();
      ctx.arc(enemy.x, enemy.y, enemy.r + 14, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  function drawEnemyEffects(ctx, { radioactiveBombZones, lightningStrikes, portals, enemyTrails, toxicBossZones,
      abyssalBossWaves, darkBossDashCircles, projectiles, enemies }, { camX, camY, view }, reducedEffects) {
    ctx.save();
    ctx.translate(-camX, -camY);
    radioactiveBombZones.forEach(zone => {
      if (!isInWorldView(view, zone.x, zone.y, zone.radius + 4)) return;
      ctx.save();
      const activeAlpha = zone.active ? .35 * Math.max(0, zone.life / 3) : .42;
      ctx.globalAlpha = activeAlpha;
      ctx.fillStyle = zone.active ? '#e34c4c' : '#ff7777';
      ctx.strokeStyle = zone.active ? '#ff7777' : '#ffd0a8';
      ctx.lineWidth = zone.active ? 4 : 5;
      ctx.beginPath();
      ctx.arc(zone.x, zone.y, zone.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (!zone.active) {
        ctx.globalAlpha = .8;
        ctx.setLineDash([14, 10]);
        ctx.beginPath();
        ctx.arc(zone.x, zone.y, zone.radius * Math.max(.15, zone.telegraphTimer / 2), 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
    });
    lightningStrikes.forEach(strike => {
      if (!isInWorldView(view, strike.x, strike.y, Math.max(strike.radius, 210))) return;
      ctx.save();
      if (strike.struck) {
        ctx.globalAlpha = Math.max(0, strike.flashTimer / .25) * (reducedEffects ? .35 : 1);
        ctx.strokeStyle = '#d9faff';
        ctx.shadowBlur = 18;
        ctx.shadowColor = '#8bdff0';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(strike.x, strike.y - 180);
        ctx.lineTo(strike.x - 12, strike.y - 95);
        ctx.lineTo(strike.x + 10, strike.y - 35);
        ctx.lineTo(strike.x, strike.y);
        ctx.stroke();
      } else {
        ctx.globalAlpha = .65;
        ctx.fillStyle = '#f6ed9833';
        ctx.strokeStyle = '#f6ed98';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(strike.x, strike.y, strike.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    });
    portals.forEach(portal => {
      if (!isInWorldView(view, portal.x, portal.y, 48)) return;
      ctx.save();
      ctx.globalAlpha = Math.min(1, portal.timer);
      ctx.strokeStyle = '#ca8bea';
      ctx.fillStyle = '#ca8bea33';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(portal.x, portal.y, 42, 24, performance.now() / 500, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
    enemyTrails.forEach(trail => {
      if (!isInWorldView(view, trail.x, trail.y, trail.radius + 2)) return;
      ctx.save();
      ctx.globalAlpha = Math.max(0, trail.life / trail.maxLife) * .65;
      ctx.fillStyle = trail.color || '#ef6672';
      ctx.beginPath();
      ctx.arc(trail.x, trail.y, trail.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    toxicBossZones.forEach(zone => {
      if (!isInWorldView(view, zone.x, zone.y, zone.radius + 4)) return;
      ctx.save();
      ctx.globalAlpha = .45 * zone.life / zone.maxLife;
      ctx.fillStyle = '#8fbf3f';
      ctx.strokeStyle = '#b7dc61';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(zone.x, zone.y, zone.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
    abyssalBossWaves.forEach(wave => {
      if (!isInWorldView(view, wave.x, wave.y, wave.radius + 4)) return;
      ctx.save();
      ctx.globalAlpha = .32 * wave.life / wave.maxLife;
      ctx.fillStyle = '#709ed0';
      ctx.strokeStyle = '#b9d5f2';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
    darkBossDashCircles.forEach(circle => {
      if (!isInWorldView(view, circle.x, circle.y, circle.radius + 4)) return;
      ctx.save();
      ctx.globalAlpha = .6 * circle.life / circle.maxLife;
      ctx.fillStyle = '#809eea55';
      ctx.strokeStyle = '#a9bdff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(circle.x, circle.y, circle.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
    projectiles.filter(projectile => projectile.singularity).forEach(projectile => {
      if (!isInWorldView(view, projectile.x, projectile.y, Math.max(projectile.singularityRadius, projectile.radius) + 4)) return;
      ctx.save();
      ctx.globalAlpha = .22;
      ctx.fillStyle = '#ec7dc4';
      ctx.strokeStyle = '#f3a5dc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(projectile.x, projectile.y, projectile.singularityRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.globalAlpha = .9;
      ctx.beginPath();
      ctx.arc(projectile.x, projectile.y, projectile.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    enemies.forEach(enemy => {
      const radius = Math.max(enemy.r + 60, radioactiveAuraRadius, deadStarBossAuraRadius, sectorOneBossAuraRadius) + 4;
      if (!isInWorldView(view, enemy.x, enemy.y, radius)) return;
      if (hasEnemyEffect(enemy, 'radioactive-aura')) {
        ctx.save();
        ctx.globalAlpha = .18 + Math.sin(performance.now() / 160) * .04;
        ctx.fillStyle = '#e34c4c';
        ctx.strokeStyle = '#ff7777';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(enemy.x, enemy.y, radioactiveAuraRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      if (enemy.effect === 'dead-star-boss-aura' && enemy.deadStarAuraTimer > 0) {
        ctx.save();
        ctx.globalAlpha = .22 * enemy.deadStarAuraTimer / .75;
        ctx.fillStyle = '#ffb067';
        ctx.strokeStyle = '#ffdf91';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(enemy.x, enemy.y, deadStarBossAuraRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      if (enemy.effect === 'dark-boss-charge' && enemy.darkDashPauseTimer > 0) {
        ctx.save();
        ctx.globalAlpha = .65;
        ctx.strokeStyle = '#a9bdff';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(enemy.x, enemy.y, enemy.r + 18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (enemy.effect === 'frozen-boss-aura' || enemy.effect === 'ashen-boss-aura') {
        ctx.save();
        ctx.globalAlpha = .2 + Math.sin(performance.now() / 180) * .04;
        ctx.fillStyle = enemy.effect === 'frozen-boss-aura' ? '#8bd9f2' : '#d8a75d';
        ctx.strokeStyle = ctx.fillStyle;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(enemy.x, enemy.y, sectorOneBossAuraRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      if (hasEnemyEffect(enemy, 'spin-attack') && enemy.spinTimer > 0) {
        ctx.save();
        ctx.globalAlpha = enemy.spinTimer / .5;
        ctx.strokeStyle = '#809eea';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(enemy.x, enemy.y, 80, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (!hasEnemyEffect(enemy, 'storm-sword') || enemy.stormSwingTimer <= 0) return;
      ctx.save();
      ctx.translate(enemy.x, enemy.y);
      ctx.rotate(enemy.facingAngle);
      ctx.strokeStyle = '#8db7ee';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(enemy.r, -18);
      ctx.lineTo(enemy.r + 52, 0);
      ctx.lineTo(enemy.r, 18);
      ctx.stroke();
      ctx.restore();
    });
    ctx.restore();
  }

  function drawStandardEnemy(ctx, enemy, player) {
    const shape = (enemy.familyIndex + enemy.variant.length) % 6;
    ctx.save();
    ctx.translate(enemy.x, enemy.y);
    if (enemy.effect === 'null-boss-lane' && (enemy.nullLaneTimer > 0 || enemy.nullSpikesTimer > 0)) {
      ctx.save();
      ctx.rotate(enemy.nullLaneAngle);
      ctx.globalAlpha = enemy.nullSpikesTimer > 0 ? .9 : .5;
      ctx.fillStyle = enemy.nullSpikesTimer > 0 ? '#b9f4ff99' : '#f7e5c566';
      ctx.strokeStyle = enemy.nullSpikesTimer > 0 ? '#e5fcff' : '#f7e5c5';
      ctx.lineWidth = 3;
      ctx.fillRect(0, -nullBossLaneWidth / 2, nullBossLaneLength, nullBossLaneWidth);
      ctx.strokeRect(0, -nullBossLaneWidth / 2, nullBossLaneLength, nullBossLaneWidth);
      if (enemy.nullSpikesTimer > 0) {
        ctx.fillStyle = '#e5fcff';
        for (let x = 14; x < nullBossLaneLength; x += 28) {
          ctx.beginPath();
          ctx.moveTo(x - 9, -nullBossLaneWidth / 2);
          ctx.lineTo(x, -nullBossLaneWidth / 2 - 16);
          ctx.lineTo(x + 9, -nullBossLaneWidth / 2);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(x - 9, nullBossLaneWidth / 2);
          ctx.lineTo(x, nullBossLaneWidth / 2 + 16);
          ctx.lineTo(x + 9, nullBossLaneWidth / 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
    if (hasEnemyEffect(enemy, 'slow-aura')) {
      ctx.save();
      ctx.fillStyle = '#82c5d733';
      ctx.strokeStyle = '#82c5d777';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, frostfallAuraRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    if (enemy.effect === 'thunder-boss-aura') {
      ctx.save();
      ctx.fillStyle = '#8bdff022';
      ctx.strokeStyle = '#8bdff077';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, sectorTwoBossAuraRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    if (enemy.effect === 'gravity-boss-aura') {
      ctx.save();
      ctx.fillStyle = '#9d7be522';
      ctx.strokeStyle = '#c3a5ff77';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, sectorThreeBossAuraRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.strokeStyle = enemy.color;
    ctx.fillStyle = `${enemy.color}55`;
    ctx.lineWidth = enemy.boss ? 4 : 2;
    ctx.globalAlpha = enemy.boss ? 0.95 : 0.82;

    ctx.beginPath();
    if (shape === 0) {
      ctx.arc(0, 0, enemy.r + 8, 0, Math.PI * 2);
    } else if (shape === 1) {
      ctx.moveTo(0, -enemy.r - 8);
      ctx.lineTo(enemy.r + 8, enemy.r + 4);
      ctx.lineTo(-enemy.r - 8, enemy.r + 4);
      ctx.closePath();
    } else if (shape === 2) {
      ctx.rect(-enemy.r - 7, -enemy.r - 7, (enemy.r + 7) * 2, (enemy.r + 7) * 2);
    } else if (shape === 3) {
      for (let i = 0; i < 8; i++) {
        const angle = i * Math.PI / 4;
        const radius = i % 2 ? enemy.r * 0.72 : enemy.r + 9;
        ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
      }
      ctx.closePath();
    } else if (shape === 4) {
      ctx.ellipse(0, 0, enemy.r + 10, enemy.r + 2, 0, 0, Math.PI * 2);
    } else {
      ctx.moveTo(-enemy.r - 8, 0);
      ctx.lineTo(0, -enemy.r - 10);
      ctx.lineTo(enemy.r + 8, 0);
      ctx.lineTo(0, enemy.r + 10);
      ctx.closePath();
    }
    ctx.fill();
    ctx.stroke();
    if (enemy.effect === 'wraith-boss-guards' && enemy.wraithGuards.some(guard => !guard.defeated)) {
      ctx.save();
      ctx.globalAlpha = .35;
      ctx.strokeStyle = '#c9b8ff';
      ctx.fillStyle = '#c9b8ff22';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, enemy.r + 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    if (enemy.effect === 'blackroot-boss-brambles') {
      ctx.save();
      ctx.strokeStyle = '#9bbf55';
      ctx.lineWidth = blackrootBossBrambleRadius * 2;
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const angle = enemy.brambleOrbitAngle + i * Math.PI * 2 / 3;
        const centerX = Math.cos(angle) * (enemy.r + blackrootBossBrambleLength / 2);
        const centerY = Math.sin(angle) * (enemy.r + blackrootBossBrambleLength / 2);
        const tangentAngle = angle + Math.PI / 2;
        const halfLength = blackrootBossBrambleLength / 2;
        ctx.beginPath();
        ctx.moveTo(centerX - Math.cos(tangentAngle) * halfLength, centerY - Math.sin(tangentAngle) * halfLength);
        ctx.lineTo(centerX + Math.cos(tangentAngle) * halfLength, centerY + Math.sin(tangentAngle) * halfLength);
        ctx.stroke();
      }
      ctx.restore();
    }
    if (enemy.effect === 'ironwood-boss-shield' && enemy.ironwoodShieldHp > 0) {
      ctx.save();
      ctx.rotate(Math.atan2(player.y - enemy.y, player.x - enemy.x));
      ctx.fillStyle = '#7f9a66';
      ctx.strokeStyle = '#d1dda2';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(enemy.r + 6, -enemy.r * .8);
      ctx.lineTo(enemy.r + 20, -enemy.r * .6);
      ctx.lineTo(enemy.r + 20, enemy.r * .6);
      ctx.lineTo(enemy.r + 6, enemy.r * .8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    ctx.globalAlpha = 1;
    ctx.fillStyle = '#f7e5c5';
    ctx.font = `${enemy.boss ? 'bold 11px' : '9px'} Space Mono`;
    ctx.fillText(`${enemy.family} // ${enemy.variant}`, enemy.x, enemy.y - enemy.r - 18);

    if (enemy.maxHp > 1) {
      ctx.fillStyle = '#17131a';
      ctx.fillRect(enemy.x - enemy.r, enemy.y - enemy.r - 9, enemy.r * 2, 3);
      ctx.fillStyle = enemy.boss ? '#ffcf70' : enemy.color;
      ctx.fillRect(enemy.x - enemy.r, enemy.y - enemy.r - 9, enemy.r * 2 * Math.max(0, enemy.hp / enemy.maxHp), 3);
    }
    if (enemy.effect === 'ironwood-boss-shield' && enemy.ironwoodShieldMaxHp > 0 && enemy.ironwoodShieldHp > 0) {
      const shieldBarY = enemy.y - enemy.r - 4;
      ctx.fillStyle = '#17131a';
      ctx.fillRect(enemy.x - enemy.r, shieldBarY, enemy.r * 2, 3);
      ctx.fillStyle = '#b5d68b';
      ctx.fillRect(enemy.x - enemy.r, shieldBarY, enemy.r * 2 * (enemy.ironwoodShieldHp / enemy.ironwoodShieldMaxHp), 3);
    }
  }

  function drawVoidWorm(ctx, enemy, player) {
    ctx.save();
    ctx.translate(enemy.x, enemy.y);
    ctx.rotate(Math.atan2(player.y - enemy.y, player.x - enemy.x));
    ctx.strokeStyle = '#0e6b5c';
    ctx.fillStyle = '#03040e';
    ctx.lineWidth = 2;
    for (let i = 0; i < 7; i++) {
      const offset = i * 11;
      const radius = i === 0 ? 20 : 15;
      ctx.beginPath();
      ctx.arc(-offset, 0, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-offset - 4, -radius);
      ctx.lineTo(-offset - 12, -radius - 8);
      ctx.moveTo(-offset - 4, radius);
      ctx.lineTo(-offset - 12, radius + 8);
      ctx.stroke();
    }
    ctx.restore();

    const barWidth = 82;
    const barY = enemy.y - 48;
    ctx.fillStyle = '#17131a';
    ctx.fillRect(enemy.x - barWidth / 2, barY, barWidth, 5);
    ctx.fillStyle = '#0e6b5c';
    ctx.fillRect(enemy.x - barWidth / 2, barY, barWidth * Math.max(0, enemy.hp / enemy.maxHp), 5);
    ctx.fillStyle = '#f7e5c5';
    ctx.font = 'bold 10px Space Mono';
    ctx.fillText(`${enemy.family} // ${enemy.variant}`, enemy.x, barY - 7);
  }

  function drawEpilogueBoss(ctx, enemy, player) {
    const stalker = enemy.voidStalker;
    const windup = stalker ? enemy.huntState === 'windup' : enemy.moveState === 'windup';
    const zones = enemy.zones ?? [];
    if (enemy.foreman && enemy.waveGates.length) {
      ctx.save();
      ctx.strokeStyle = '#bf9bff';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 5]);
      for (const gate of enemy.waveGates) ctx.strokeRect(gate.x - 42, gate.y - 42, 84, 84);
      ctx.restore();
    }
    if (windup || enemy.moveState === 'impact' || (stalker && enemy.huntState === 'impact')) {
      ctx.save();
      ctx.strokeStyle = '#ffcb81';
      ctx.fillStyle = '#ff8b6140';
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 9]);
      if (zones.length) {
        zones.forEach(zone => {
          if (zone.radius) {
            ctx.beginPath();
            ctx.arc(zone.x, zone.y, zone.radius, 0, 2 * Math.PI);
            ctx.fill();
            ctx.stroke();
          } else {
            ctx.fillRect(zone.x - zone.w / 2, zone.y - zone.h / 2, zone.w, zone.h);
            ctx.strokeRect(zone.x - zone.w / 2, zone.y - zone.h / 2, zone.w, zone.h);
          }
        });
      } else if (enemy.attack === 'fan' || enemy.attack === 'burst') {
        ctx.translate(enemy.x, enemy.y);
        ctx.beginPath();
        if (enemy.attack === 'burst') ctx.arc(0, 0, enemy.r + 54, 0, 2 * Math.PI);
        else {
          ctx.moveTo(0, 0);
          const spread = stalker ? (2 + enemy.phase) * .14 : .55;
          ctx.arc(0, 0, 510, enemy.chargeAngle - spread, enemy.chargeAngle + spread);
          ctx.closePath();
        }
        ctx.fill();
        ctx.stroke();
      } else if (windup) {
        ctx.translate(enemy.x, enemy.y);
        ctx.rotate(enemy.chargeAngle);
        const range = stalker ? (1050 + enemy.phase * 75) * .67 : enemy.phase === 2 ? 702 : 754;
        const halfWidth = enemy.r + 10;
        ctx.fillRect(0, -halfWidth, range, halfWidth * 2);
        ctx.strokeRect(0, -halfWidth, range, halfWidth * 2);
      }
      ctx.restore();
    }
    ctx.save();
    ctx.translate(enemy.x, enemy.y);
    ctx.rotate(windup ? enemy.chargeAngle : Math.atan2(player.y - enemy.y, player.x - enemy.x));
    const r = enemy.r;
    const articulated = stalker || enemy.phase > 1;
    const color = windup ? '#ffd895' : stalker ? '#a688ff' : '#ff925e';
    ctx.strokeStyle = color;
    ctx.fillStyle = stalker ? '#221733' : '#35252c';
    ctx.lineWidth = 4;
    if (articulated) {
      for (const side of [-1, 1]) for (const offset of [-.6, -.15, .3]) {
        ctx.beginPath();
        ctx.moveTo(offset * r, side * r * .38);
        ctx.lineTo((offset - .15) * r, side * r * .82);
        ctx.lineTo((offset + .3) * r, side * r * 1.12);
        ctx.stroke();
      }
    }
    ctx.beginPath();
    ctx.moveTo(r, 0);
    ctx.lineTo(r * .33, -r * .62);
    ctx.lineTo(-r * .72, -r * .68);
    ctx.lineTo(-r, 0);
    ctx.lineTo(-r * .72, r * .68);
    ctx.lineTo(r * .33, r * .62);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.fillRect(r * .25, -5, r * .45, 10);
    ctx.restore();

    ctx.save();
    ctx.textAlign = 'center';
    const barWidth = 150;
    const barY = enemy.y - enemy.r - 25;
    ctx.fillStyle = '#17131a';
    ctx.fillRect(enemy.x - barWidth / 2, barY, barWidth, 7);
    ctx.fillStyle = color;
    ctx.fillRect(enemy.x - barWidth / 2, barY, barWidth * Math.max(0, enemy.hp / enemy.maxHp), 7);
    ctx.strokeStyle = '#e0aaff';
    ctx.strokeRect(enemy.x - barWidth / 2 - .5, barY - .5, barWidth + 1, 8);
    ctx.fillStyle = '#f7e5c5';
    ctx.font = 'bold 12px Space Mono';
    ctx.fillText(stalker ? `${enemy.family} // PHASE ${enemy.phase} // ${enemy.huntState.toUpperCase()}` : `${enemy.family} // PHASE ${enemy.phase}`, enemy.x, barY - 8);
    ctx.restore();
  }

  function drawVoidWalker(ctx, enemy) {
    // Body & Visuals
    ctx.save();
    ctx.translate(enemy.x, enemy.y);

    const baseColor = '#0e6b5c';
    if (enemy.attackFlashTimer > 0) {
      const glowColor = 'rgba(157, 78, 221, 0.34)';
      const pulse = Math.sin(Date.now() * 0.012) * 6;
      ctx.beginPath();
      ctx.arc(0, 0, enemy.r + 14 + pulse, 0, Math.PI * 2);
      ctx.fillStyle = glowColor;
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(0, 0, enemy.r, 0, Math.PI * 2);
    ctx.fillStyle = baseColor;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#408075';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, enemy.r * 0.35, 0, Math.PI * 2);
    ctx.fillStyle = '#110022';
    ctx.fill();
    ctx.restore();

    // Health Bar & Name Tag
    ctx.save();
    ctx.textAlign = 'center';

    const barWidth = 36;
    const barHeight = 4;
    const barX = enemy.x - barWidth / 2;
    const barY = enemy.y - enemy.r - 14;

    // Label
    ctx.fillStyle = '#f7e5c5';
    ctx.font = 'bold 9px Space Mono';
    ctx.fillText(`${enemy.family} // ${enemy.variant}`, enemy.x, barY - 4);

    // Health Bar Background
    ctx.fillStyle = '#17131a';
    ctx.fillRect(barX, barY, barWidth, barHeight);

    // Health Bar Fill
    const hpRatio = Math.max(0, Math.min(1, enemy.hp / enemy.maxHp));
    ctx.fillStyle = '#9d4edd';
    ctx.fillRect(barX, barY, barWidth * hpRatio, barHeight);

    // Health Bar Border
    ctx.strokeStyle = '#e0aaff';
    ctx.lineWidth = 1;
    ctx.strokeRect(barX - 0.5, barY - 0.5, barWidth + 1, barHeight + 1);

    ctx.restore();
  }

  root.FTHEnemyRenderer = {
    drawEnemies, drawEnemyEffects
  };
})(window);
