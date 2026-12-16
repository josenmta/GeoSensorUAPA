# GeoSensor UAPA

Unidad VI: Servicios de Localización y Sensores. Ionic + Angular + Capacitor.
Autor: José Enmanuel Tavárez Pérez (100077576)

## Funciones
Ubicación actual, mapa Leaflet/OpenStreetMap, rastreo con watchPosition(), manejo de errores,
geocerca con Haversine y acelerómetro/giroscopio con @capacitor/motion.

## Ejecutar en Android
    npm install
    npm run build
    npx cap sync android
    npx cap open android

En Android Studio, conecta el teléfono (depuración USB activada) y pulsa Run.
Pruebas de Haversine: `npm test`
