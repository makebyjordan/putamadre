# 📍 Sistema de Geolocalización

## Funcionalidad Implementada

El sistema ahora registra **automáticamente la ubicación exacta** (calle y número) cada vez que un trabajador ficha entrada o salida.

---

## 🌍 Cómo Funciona

### 1. **Captura de Coordenadas**
Cuando el trabajador hace clic en "Fichar Entrada" o "Fichar Salida":
- Se solicita permiso de geolocalización al navegador
- Se obtienen las coordenadas GPS (latitud y longitud)
- Precisión alta (enableHighAccuracy: true)

### 2. **Reverse Geocoding**
Las coordenadas se convierten en dirección legible usando:
- **API**: Nominatim (OpenStreetMap) - Gratuita y sin límites estrictos
- **Formato**: Calle + Número, Ciudad, País
- **Ejemplo**: `Calle Mayor 15, Madrid, España`

### 3. **Almacenamiento**
La dirección se guarda en la base de datos:
- Campo `localizacion` en tabla `fichajes`
- Visible para el trabajador en su historial
- Visible para la empresa en el panel de fichajes

---

## 🔐 Permisos del Navegador

### Primera Vez
El navegador pedirá permiso para acceder a la ubicación:

**Chrome/Edge:**
```
"localhost:5174 quiere conocer tu ubicación"
[Bloquear] [Permitir]
```

**Firefox:**
```
"¿Permitir que localhost:5174 acceda a tu ubicación?"
[No permitir] [Permitir]
```

**Safari:**
```
"localhost:5174 desea usar tu ubicación actual"
[No permitir] [Permitir]
```

### Activar Permisos Manualmente

**Chrome:**
1. Clic en el candado 🔒 junto a la URL
2. Permisos del sitio → Ubicación → Permitir

**Firefox:**
1. Clic en el candado 🔒
2. Permisos → Ubicación → Permitir

**Safari:**
1. Safari → Preferencias → Sitios web → Ubicación
2. Buscar localhost → Permitir

---

## 📱 Precisión de la Ubicación

### Desktop (PC/Mac)
- **Precisión**: 20-100 metros
- **Método**: IP + WiFi + Base de datos de ubicaciones
- **Nota**: Menos preciso que móvil

### Móvil (Smartphone/Tablet)
- **Precisión**: 5-20 metros
- **Método**: GPS + WiFi + Datos móviles
- **Nota**: Muy preciso, especialmente al aire libre

### Factores que Afectan la Precisión
- ✅ **Buena**: Al aire libre, GPS activo, buena señal
- ⚠️ **Media**: Interior con WiFi, ventanas cerca
- ❌ **Baja**: Sótanos, edificios sin WiFi, sin GPS

---

## 🎯 Visualización

### Para Trabajadores
**Dashboard Trabajador:**
- Al fichar: "✅ Fichaje de entrada registrado en: Calle Mayor 15, Madrid, España"
- Estado actual: Muestra ubicación del último fichaje con icono 📍
- Historial: Columna "Localización" en tabla

### Para Empresas
**Dashboard Empresa:**
- Tabla de fichajes: Nueva columna "Ubicación"
- Ver dónde fichó cada trabajador
- Útil para verificar asistencia en ubicaciones específicas

---

## 🛠️ Configuración Técnica

### Frontend
**Archivo**: `frontend/src/services/geolocation.ts`

```typescript
// Opciones de geolocalización
{
  enableHighAccuracy: true,  // Máxima precisión (usa GPS)
  timeout: 10000,            // 10 segundos máximo
  maximumAge: 0              // No usar caché
}
```

### API de Reverse Geocoding
**Proveedor**: Nominatim (OpenStreetMap)
- **URL**: `https://nominatim.openstreetmap.org/reverse`
- **Gratuito**: Sí
- **Límite**: ~1 petición/segundo (suficiente para fichajes)
- **Sin API Key**: No requiere registro

### Formato de Dirección
Prioridad de construcción:
1. `road` (calle) + `house_number` (número)
2. `city/town/village` (ciudad)
3. `country` (país)
4. Si falla: Coordenadas GPS

---

## 🚨 Manejo de Errores

### Permiso Denegado
```
Error: Permiso de ubicación denegado. 
Activa la geolocalización en tu navegador.
```
**Solución**: Activar permisos manualmente (ver arriba)

### Ubicación No Disponible
```
Error: Ubicación no disponible
```
**Causas**:
- GPS desactivado
- Sin conexión a internet
- Navegador sin soporte

### Timeout
```
Error: Tiempo de espera agotado
```
**Causas**:
- Señal GPS débil
- Tarda más de 10 segundos

### Fallback
Si el reverse geocoding falla, se guardan las coordenadas:
```
40.416775, -3.703790
```

---

## 📊 Base de Datos

### Tabla `fichajes`
```sql
CREATE TABLE fichajes (
  id INTEGER PRIMARY KEY,
  trabajador_id INTEGER NOT NULL,
  tipo TEXT NOT NULL,           -- 'entrada' | 'salida'
  timestamp TEXT DEFAULT CURRENT_TIMESTAMP,
  localizacion TEXT,            -- ← Nueva columna
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
```

### Ejemplo de Registro
```json
{
  "id": 1,
  "trabajador_id": 2,
  "tipo": "entrada",
  "timestamp": "2025-10-19T08:30:15.000Z",
  "localizacion": "Calle Gran Vía 28, Madrid, España",
  "created_at": "2025-10-19T08:30:15.000Z"
}
```

---

## 🔒 Privacidad y Seguridad

### ✅ Buenas Prácticas Implementadas
- Solo se captura ubicación al fichar (no seguimiento continuo)
- Permiso explícito del usuario requerido
- Solo texto de dirección (no coordenadas exactas en DB)
- Visible para el trabajador (transparencia)

### ⚠️ Consideraciones Legales
- **RGPD/LOPD**: Informar a trabajadores sobre captura de ubicación
- **Consentimiento**: Obtener autorización por escrito
- **Finalidad**: Solo para control de asistencia
- **Retención**: Definir tiempo de conservación de datos

---

## 🧪 Testing

### Probar en Desarrollo
1. Login como trabajador: `juan@test.com` / `123456`
2. Permitir ubicación cuando el navegador lo solicite
3. Clic en "Fichar Entrada"
4. Esperar mensaje: "📍 Obteniendo ubicación..."
5. Ver confirmación con dirección
6. Verificar en historial

### Probar Diferentes Escenarios
- ✅ Con permisos activados
- ❌ Con permisos denegados
- 🌐 Sin conexión a internet
- 📱 En móvil vs desktop

---

## 🚀 Mejoras Futuras

### Posibles Extensiones
- [ ] Mapa interactivo mostrando ubicaciones de fichajes
- [ ] Alertas si fichaje fuera de zona permitida (geofencing)
- [ ] Exportar reportes con ubicaciones
- [ ] Historial de ubicaciones en mapa
- [ ] Comparar ubicación con localización asignada al trabajador
- [ ] Modo offline con sincronización posterior

---

## 📝 Notas Importantes

1. **Producción**: Cambiar a HTTPS (geolocalización no funciona en HTTP en producción)
2. **Alternativas**: Google Maps Geocoding API (requiere API key de pago)
3. **Caché**: Considerar cachear direcciones para coordenadas similares
4. **Rate Limiting**: Nominatim tiene límite de 1 req/seg (suficiente para fichajes)

---

## 🆘 Soporte

### Problemas Comunes

**"No se puede obtener ubicación"**
- Verificar permisos del navegador
- Comprobar que HTTPS esté activo (producción)
- Verificar conexión a internet

**"Dirección incorrecta"**
- Puede ser imprecisión del GPS
- Esperar unos segundos y reintentar
- Verificar señal GPS (salir al exterior)

**"Coordenadas en lugar de dirección"**
- API de Nominatim no disponible temporalmente
- Sin conexión a internet
- Ubicación muy remota sin datos en OpenStreetMap

---

¡Sistema de geolocalización completamente funcional! 🎉
