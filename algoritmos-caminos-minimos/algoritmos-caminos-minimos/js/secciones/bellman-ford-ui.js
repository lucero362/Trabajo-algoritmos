export function textoPasadaBellman(changes){return changes.length?`Mejoras: ${changes.map(c=>`${c.to} ${c.before} → ${c.after}`).join('; ')}.`:'No hubo cambios en esta pasada.';}
