---
name: modal-redesign-completion
description: All tasks for the "Reserva rápida por WhatsApp" modal redesign and Google Maps updates completed
metadata:
  type: project
---

Both user-requested adjustments completed:
1. Google Maps: iframe src updated to `https://maps.google.com/maps?q=Calle%2018%20%238-14%2C%20Pasto%2C%20Nari%C3%B1o%2C%20Colombia&t=&z=16&ie=UTF8&iwloc=&output=embed` and "Abrir en Google Maps" link updated to `https://www.google.com/maps/search/?api=1&query=Hotel+Rialto+Suite+Calle+18+8-14+Barrio+Venecia+Pasto+Narino+Colombia` with `target="_blank" rel="noopener noreferrer"`. Location address card shows: `Calle 18 # 8-14, Barrio Venecia, Pasto (a pocos pasos de la Terminal de Transporte)`.
2. Modal centering verified correct: no `left: 50%`, `margin-left`, or `transform: translateX(...)` on the panel; overlay uses `position: fixed; inset: 0` and panel is centered via `align-items: center; justify-content: center` flex container. Animation `slideUp` uses only `translateY` (no horizontal axis).