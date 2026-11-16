export const KM_TO_MI = 0.621371;

export const INITIAL_MAINTENANCE_ITEMS = [
  {
    id: 'oil-filter',
    name: 'Cambio de Aceite y Filtro de Motor',
    intervalKm: 8000,
    lastDoneKm: 80000,
    spec: 'Aceite Sintético SAE 5W-20 (4.2 L / 4.5 qt) + Filtro Mopar MO-899.'
  },
  {
    id: 'tires-brakes',
    name: 'Rotación de Llantas e Inspección de Frenos',
    intervalKm: 10000,
    lastDoneKm: 78000,
    spec: 'Rotación en X, espesor de pastillas (>3 mm) y presión 33–35 PSI en frío.'
  },
  {
    id: 'air-cabin-filters',
    name: 'Filtro de Aire de Motor y Filtro de Cabina',
    intervalKm: 24000,
    lastDoneKm: 72000,
    spec: 'Reemplazo cada 24,000 km o 12 meses en zonas con polvo.'
  },
  {
    id: 'spark-plugs',
    name: 'Bujías de Encendido (Motor 2.0L DOHC)',
    intervalKm: 48000,
    lastDoneKm: 48000,
    spec: 'Champion Níquel ZFR5F-11 (calibración 0.043 in / 1.1 mm) o Iridio (160,000 km).'
  },
  {
    id: 'cvt2-fluid',
    name: 'Fluido de Transmisión Automática CVT2 y Filtros',
    intervalKm: 96000,
    lastDoneKm: 0,
    spec: 'Exclusivo Mopar CVTF+4 (~7.1 L recambio) + filtro interno de cárter y enfriador.'
  },
  {
    id: 'brake-coolant',
    name: 'Líquido de Frenos (DOT 3) y Refrigerante (OAT)',
    intervalKm: 80000,
    lastDoneKm: 40000,
    spec: 'Inspección cada 20,000 km; purga y reemplazo cada 80,000 km o 5 años.'
  },
  {
    id: 'serpentine-battery',
    name: 'Correa de Accesorios (Serpentina) y Batería',
    intervalKm: 32000,
    lastDoneKm: 64000,
    spec: 'Inspección de grietas/tensión en correa, poleas y carga de batería Grupo 35.'
  }
];

export const TOOL_CATEGORIES = [
  'Todos',
  'Kingbolen Ediag Elite',
  'Launch CR3008 Plus',
  'Multímetro INGCO DM2002',
  'Probador de Relés ANENG RT01',
  'Medidor de Neumáticos',
  'Inspección Visual Compass MK'
];

export const DIAGNOSTIC_ROUTINES = [
  // --- KINGBOLEN EDIAG ELITE (6) ---
  {
    id: 'kb-1',
    tool: 'Kingbolen Ediag Elite',
    title: 'Escaneo Completo de Módulos Chrysler/Jeep',
    frequency: 'Cada 5,000 km o pre-viaje',
    steps: [
      'Conecta el dongle Ediag Elite al puerto OBD-II bajo el tablero (lado conductor) y pon el interruptor en posición ON sin encender el motor.',
      'Abre la app Ediag > Diagnóstico > Jeep > Selección Automática (VIN) > Escaneo Inteligente (Topology/Health Report).',
      'Verifica comunicación y códigos en PCM (Motor), TCM (Transmisión CVT2), ABS, SRS (Airbags), BCM y TIPM.',
      'Guarda el reporte PDF inicial antes de borrar cualquier código histórico.'
    ],
    note: 'Precaución: No desconectes el VCI mientras lee módulos CAN-B o TIPM.'
  },
  {
    id: 'kb-2',
    tool: 'Kingbolen Ediag Elite',
    title: 'Temperatura de Fluido CVT2 y Contador de Degradación',
    frequency: 'Cada 10,000 km o cambio de fluido',
    steps: [
      'Con el motor encendido y vehículo estacionado en P con freno de mano, ingresa a TCM (Transmission Control Module) > Flujo de Datos.',
      'Selecciona "Transmission Fluid Temperature" y verifica que en operación normal oscile entre 65 °C y 95 °C.',
      'Revisa el parámetro "CVTF Deterioration Date / Counter" (se incrementa cuando el fluido supera 90 °C).',
      'Solo tras reemplazar el fluido Mopar CVTF+4, entra en Funciones Especiales > Reset CVTF Deterioration.'
    ],
    note: 'Alerta: Si la temperatura supera los 110 °C, revisa limpieza del enfriador auxiliar CVT.'
  },
  {
    id: 'kb-3',
    tool: 'Kingbolen Ediag Elite',
    title: 'Reaprendizaje del Cuerpo de Aceleración Electrónico (ETC)',
    frequency: 'Después de limpiar mariposa o desconectar batería',
    steps: [
      'Asegura que el motor esté completamente apagado, batería > 12.2 V y pedal de acelerador sin pisar.',
      'Ingresa a PCM > Funciones Especiales > ETC Throttle Relearn.',
      'Sigue las instrucciones en pantalla: gira la llave a ON (sin dar marcha) durante 10 segundos para calibrar topes.',
      'Enciende el motor en ralentí sin cargas (A/C apagado) por 3 minutos y confirma RPM estables entre 650 y 750 RPM.'
    ],
    note: 'Nota: Evita mover manualmente la mariposa con el switch en ON.'
  },
  {
    id: 'kb-4',
    tool: 'Kingbolen Ediag Elite',
    title: 'Prueba Activa de Ventiladores y Termostato Dual',
    frequency: 'Cada 15,000 km o antes de temporada calurosa',
    steps: [
      'Ingresa a PCM > Prueba de Actuadores (Actuation Test) > Radiator Fan Low / High Speed.',
      'Activa velocidad baja y confirma giro suave sin vibraciones; repite con velocidad alta.',
      'Monitorea en vivo "Engine Coolant Temp (ECT)" hasta alcanzar la apertura del termostato (~92 °C – 98 °C).'
    ],
    note: 'Seguridad: Mantén manos y cables alejados de las aspas del electroventilador.'
  },
  {
    id: 'kb-5',
    tool: 'Kingbolen Ediag Elite',
    title: 'Purga Activa y Sensores de Velocidad de Rueda ABS',
    frequency: 'Al cambiar líquido DOT 3 o encender testigo ABS',
    steps: [
      'Ingresa al módulo ABS > Flujo de Datos y selecciona los 4 sensores WSS (FL, FR, RL, RR).',
      'Avanza en línea recta a baja velocidad (< 20 km/h) y confirma que las 4 ruedas marquen exactamente la misma velocidad.',
      'Si cambiaste líquido de frenos o bomba, ejecuta Funciones Especiales > ABS Automated Bleed siguiendo el orden de ruedas.'
    ],
    note: 'Importante: Mantén lleno el depósito DOT 3 durante toda la purga activa.'
  },
  {
    id: 'kb-6',
    tool: 'Kingbolen Ediag Elite',
    title: 'Balance de Inyectores y Prueba Solenoide EVAP',
    frequency: 'Cada 20,000 km',
    steps: [
      'Con el motor en temperatura normal de trabajo, entra a PCM > Pruebas Activas.',
      'Ejecuta corte individual de inyectores (1 al 4) y observa que la caída de RPM sea uniforme en los 4 cilindros.',
      'Activa el solenoide de purga EVAP y escucha el clic mecánico constante junto al múltiple de admisión.'
    ],
    note: 'Referencia: Una diferencia marcada de caída en un cilindro indica inyector sucio o falla de bobina.'
  },

  // --- LAUNCH CR3008 PLUS (6) ---
  {
    id: 'ln-1',
    tool: 'Launch CR3008 Plus',
    title: 'Lectura de Códigos Almacenados y Pendientes (Mode $03 / $07)',
    frequency: 'Mensual o al encender Check Engine',
    steps: [
      'Conecta el Launch CR3008 Plus al puerto OBD-II y gira la llave a ON.',
      'Selecciona OBDII/EOBD > Leer Códigos > Códigos Almacenados (Mode $03) y luego Códigos Pendientes (Mode $07).',
      'Usa la tecla de consulta DTC integrada en el escáner para ver la definición exacta del fallo antes de borrar.'
    ],
    note: 'Consejo: Los códigos pendientes detectan fallos incipientes antes de encender la luz MIL.'
  },
  {
    id: 'ln-2',
    tool: 'Launch CR3008 Plus',
    title: 'Auditoría de Ajustes de Combustible (STFT y LTFT)',
    frequency: 'Cada 10,000 km',
    steps: [
      'Con el motor caliente en ralentí, entra a Flujo de Datos (Live Data) > SHRTFT1 y LONGFT1.',
      'Verifica que ambos valores oscilen dentro del rango saludable de -5% a +5%.',
      'Acelera suavemente a 2,500 RPM sostenidas: si LTFT supera +10%, revisa fugas de vacío o sensor MAP/MAF.'
    ],
    note: 'Diagnóstico: Valores negativos altos (< -10%) suelen indicar exceso de combustible o inyector goteando.'
  },
  {
    id: 'ln-3',
    tool: 'Launch CR3008 Plus',
    title: 'Gráfica en Vivo de Sensores de Oxígeno (O2 B1S1 y B1S2)',
    frequency: 'Cada 15,000 km',
    steps: [
      'Ingresa a Prueba de Sensor O2 / Flujo de Datos Gráfico con el motor a temperatura normal.',
      'Observa el sensor delantero (B1S1): debe oscilar rápidamente entre 0.1 V y 0.9 V cada segundo.',
      'Observa el sensor posterior al catalizador (B1S2): debe mantenerse estable alrededor de 0.6 V – 0.75 V.'
    ],
    note: 'Referencia: Si B1S2 oscila igual que B1S1, el convertidor catalítico ha perdido eficiencia.'
  },
  {
    id: 'ln-4',
    tool: 'Launch CR3008 Plus',
    title: 'Prueba Rápida de Voltaje de Batería y Alternador',
    frequency: 'Cada 5,000 km',
    steps: [
      'En el menú principal del Launch CR3008 Plus, selecciona la función "BAT" (Monitoreo de Batería).',
      'Con motor apagado, verifica voltaje en reposo (12.4 V – 12.7 V).',
      'Enciende el motor y observa la gráfica de carga: debe estabilizarse entre 13.8 V y 14.4 V.'
    ],
    note: 'Alerta: Voltajes inferiores a 13.4 V con luces encendidas indican desgaste en alternador o regulador.'
  },
  {
    id: 'ln-5',
    tool: 'Launch CR3008 Plus',
    title: 'Verificación de Monitores de Emisiones (I/M Readiness)',
    frequency: 'Después de borrar códigos o antes de inspección técnica',
    steps: [
      'Presiona el botón rápido "I/M" en el Launch CR3008 Plus.',
      'Revisa que los monitores de Catalizador, Sensor O2, Sistema EVAP y Fallos de Encendido aparezcan en verde (OK / Complete).',
      'Si alguno aparece incompleto (INC), realiza un ciclo de conducción mixto ciudad/carretera de 25 km.'
    ],
    note: 'Nota: Cada vez que desconectas la batería, estos monitores se reinician.'
  },
  {
    id: 'ln-6',
    tool: 'Launch CR3008 Plus',
    title: 'Análisis de Cuadro Congelado (Freeze Frame Data)',
    frequency: 'Cada vez que se registre un código DTC',
    steps: [
      'Entra a Diagnóstico > Ver Cuadro Congelado (Freeze Frame).',
      'Anota las RPM, carga del motor (LOAD_PCT), temperatura ECT y velocidad del vehículo exactas del instante en que falló.',
      'Usa esos datos para reproducir la condición exacta durante la prueba de ruta.'
    ],
    note: 'Utilidad: Permite saber si una falla ocurre solo en frío o bajo carga alta.'
  },

  // --- MULTÍMETRO INGCO DM2002 (4) ---
  {
    id: 'mm-1',
    tool: 'Multímetro INGCO DM2002',
    title: 'Voltaje en Reposo, Caída de Arranque y Carga del Alternador',
    frequency: 'Cada 5,000 km',
    steps: [
      'Conecta la punta negra en COM y la roja en VΩmA; gira el selector del INGCO DM2002 a 20 V DC.',
      'Mide en los bornes de la batería con motor apagado: lectura normal 12.4 V – 12.7 V.',
      'Pide a un asistente dar arranque mientras observas la pantalla: el voltaje no debe caer por debajo de 9.6 V.',
      'Con el motor en ralentí y luces encendidas, confirma lectura de carga entre 13.8 V y 14.4 V.'
    ],
    note: 'Seguridad: Nunca gires el selector mientras las puntas estén tocando los bornes.'
  },
  {
    id: 'mm-2',
    tool: 'Multímetro INGCO DM2002',
    title: 'Medición de Consumo Parásito (Fuga de Corriente en Reposo)',
    frequency: 'Si la batería se descarga tras 2–3 días sin uso',
    steps: [
      'Apaga el motor, retira la llave, cierra puertas/capó (engancha el pestillo del capó) y espera 20 minutos para que los módulos entren en reposo.',
      'En el INGCO DM2002, mueve la punta roja al borne izquierdo "10A" y gira el selector a "10A DC".',
      'Afloja el borne negativo de la batería, coloca la punta negra al cable negativo del auto y la roja al poste negativo de la batería antes de levantar el cable (en serie).',
      'Verifica que el consumo estable sea inferior a 0.05 A (50 mA).'
    ],
    note: 'CRÍTICO: Nunca enciendas el motor ni luces con el multímetro conectado en escala 10A.'
  },
  {
    id: 'mm-3',
    tool: 'Multímetro INGCO DM2002',
    title: 'Resistencia de Bobinas de Encendido Individuales (COP)',
    frequency: 'Cada 48,000 km (al cambiar bujías)',
    steps: [
      'Desconecta el arnés eléctrico y retira los 4 tornillos de las bobinas sobre las bujías del motor 2.0L.',
      'Coloca la punta roja en VΩmA, negra en COM y gira el selector a 200 Ω (o 2k Ω).',
      'Mide el devanado primario entre los pines del conector de cada bobina y compara los 4 valores entre sí.',
      'Todas las bobinas deben marcar valores prácticamente idénticos (aprox. 0.5 Ω – 1.2 Ω).'
    ],
    note: 'Diagnóstico: Una bobina con resistencia abierta (OL) o muy distinta a las demás debe reemplazarse.'
  },
  {
    id: 'mm-4',
    tool: 'Multímetro INGCO DM2002',
    title: 'Caída de Tensión en Masas / Tierras del Chasis y Motor',
    frequency: 'Cada 20,000 km',
    steps: [
      'Gira el selector del INGCO DM2002 a 2 V DC (o 200 mV DC) con puntas en COM y VΩmA.',
      'Con el motor encendido y luces altas activadas, apoya la punta negra en el poste negativo de la batería.',
      'Toca con la punta roja el bloque del motor y luego un punto metálico limpio del chasis.',
      'La lectura debe ser inferior a 0.10 V (100 mV); si es mayor, limpia y aprieta los cables de masa.'
    ],
    note: 'Importante: Las malas tierras causan fallos fantasma en el módulo TIPM del Compass.'
  },

  // --- PROBADOR DE RELÉS ANENG RT01 (3) ---
  {
    id: 'rl-1',
    tool: 'Probador de Relés ANENG RT01',
    title: 'Prueba de Relés de Ventiladores de Radiador (Alta y Baja)',
    frequency: 'Cada 15,000 km',
    steps: [
      'Con el encendido apagado, ubica los relés de los electroventiladores en la caja auxiliar junto al faro izquierdo / TIPM.',
      'Conecta las pinzas del ANENG RT01 a la batería del Jeep (Roja a +, Negra a -) y confirma que la pantalla marque ~12.0 V – 12.6 V.',
      'Inserta el relé en el zócalo correspondiente del probador y selecciona el interruptor en 4PIN o 5PIN según las patas del relé.',
      'Presiona el botón TEST: el tester realizará 10 ciclos de conmutación y encenderá el LED verde GOOD si pasa.'
    ],
    note: 'Alerta: Si enciende el LED rojo DEAD o no se escucha el clic interno claro, reemplaza el relé.'
  },
  {
    id: 'rl-2',
    tool: 'Probador de Relés ANENG RT01',
    title: 'Verificación de Relé de Bomba de Combustible y ASD',
    frequency: 'Cada 20,000 km',
    steps: [
      'Extrae el relé de bomba de combustible / Auto Shutdown (ASD) usando el diagrama de la tapa de fusibles.',
      'Conecta el ANENG RT01 a la batería, ajusta el selector 4PIN / 5PIN e inserta el relé.',
      'Pulsa TEST y observa el ciclo completo de apertura y cierre de contactos internos.'
    ],
    note: 'Consejo: Lleva un relé de repuesto probado como GOOD en la guantera para emergencias en ruta.'
  },
  {
    id: 'rl-3',
    tool: 'Probador de Relés ANENG RT01',
    title: 'Comprobación de Relé de Embrague A/C y Motor de Arranque',
    frequency: 'Cada 20,000 km',
    steps: [
      'Retira los relés del compresor de aire acondicionado y del solenoide de arranque.',
      'Verifica en el ANENG RT01 que la batería del vehículo tenga al menos 12.0 V en el display rojo.',
      'Ejecuta la prueba con el botón TEST y confirma luz verde GOOD sin intermitencias.'
    ],
    note: 'Precaución: Asegúrate de reinsertar cada relé en su posición y orientación exacta.'
  },

  // --- MEDIDOR DE NEUMÁTICOS (2) ---
  {
    id: 'tp-1',
    tool: 'Medidor de Neumáticos',
    title: 'Calibración de Presión en Frío (4 Ruedas + Repuesto)',
    frequency: 'Cada 15 días o antes de salir a carretera',
    steps: [
      'Realiza la medición por la mañana antes de rodar el vehículo (o tras al menos 3 horas detenido).',
      'Retira el tapón de válvula y presiona firmemente el medidor sobre el vástago sin dejar escapar aire.',
      'Ajusta las 4 llantas a 33–35 PSI (según etiqueta del pilar B de la puerta del conductor) y la de repuesto a 60 PSI.'
    ],
    note: 'Seguridad: Nunca desinfles un neumático caliente para bajarlo a 34 PSI.'
  },
  {
    id: 'tp-2',
    tool: 'Medidor de Neumáticos',
    title: 'Contraste de Lectura Manual vs Sensores TPMS del Tablero',
    frequency: 'En cada rotación de llantas (10,000 km)',
    steps: [
      'Mide y anota la presión real en frío de cada neumático con tu medidor manual.',
      'Compara contra la lectura mostrada en el clúster EVIC del tablero (si aplica) o confirma que el testigo TPMS permanezca apagado.',
      'Si el testigo parpadea 75 segundos al encender y queda fijo, uno de los sensores de válvula tiene batería agotada.'
    ],
    note: 'Referencia: Una diferencia mayor a 3 PSI respecto al tablero indica sensor descalibrado.'
  },

  // --- INSPECCIÓN VISUAL COMPASS MK (4) ---
  {
    id: 'iv-1',
    tool: 'Inspección Visual Compass MK',
    title: 'Suspensión Delantera (Bujes de Tijera, Rótulas y Terminales)',
    frequency: 'Cada 10,000 km',
    steps: [
      'Levanta el eje delantero con gato hidráulico y asegúralo con torres de seguridad.',
      'Sujeta cada rueda a las 9 y 3 en punto y muévela buscando juego en terminales de dirección; repite a las 12 y 6 para rótulas y rodamiento.',
      'Inspecciona visualmente los bujes traseros de las tijeras inferiores (punto débil conocido del Compass MK) buscando grietas en el caucho.'
    ],
    note: 'Seguridad: Nunca trabajes debajo del vehículo sostenido únicamente por el gato.'
  },
  {
    id: 'iv-2',
    tool: 'Inspección Visual Compass MK',
    title: 'Cuerpo de Aceleración y Ductos de Admisión',
    frequency: 'Cada 24,000 km',
    steps: [
      'Afloja las abrazaderas del ducto de aire entre la caja del filtro y el cuerpo de aceleración.',
      'Revisa que no existan grietas en el fuelle de goma que permitan entrada de aire no medido.',
      'Inspecciona acumulación de carbonilla alrededor del borde de la mariposa; si está sucia, limpia con limpiador específico de cuerpo de aceleración y ejecuta ETC Relearn.'
    ],
    note: 'Importante: Usa únicamente limpiador dieléctrico específico para Throttle Body.'
  },
  {
    id: 'iv-3',
    tool: 'Inspección Visual Compass MK',
    title: 'Sistema de Enfriamiento y Carcasa Doble Termostato',
    frequency: 'Cada 10,000 km',
    steps: [
      'Con el motor frío, revisa el nivel en el tanque de expansión (entre marcas MIN y MAX) y el color rosado/naranja limpio del refrigerante OAT.',
      'Inspecciona con linterna la carcasa plástica de los dos termostatos (lado izquierdo del bloque 2.0L) buscando costras rosadas o humedad.',
      'Verifica la firmeza de las mangueras superior e inferior del radiador.'
    ],
    note: 'Alerta: La carcasa plástica del termostato es un punto habitual de microfugas en motores 2.0L/2.4L World Engine.'
  },
  {
    id: 'iv-4',
    tool: 'Inspección Visual Compass MK',
    title: 'Nivel de Fluidos (Aceite Motor, Frenos DOT 3 y Dirección)',
    frequency: 'Semanal',
    steps: [
      'Con el auto en superficie nivelada y motor apagado hace 10 minutos, extrae la varilla amarilla de aceite, límpiala, vuelve a insertar y verifica nivel dentro de zona SAFE.',
      'Comprueba que el líquido de frenos en el depósito translúcido esté cerca de MAX y mantenga tono claro (no oscuro ni turbio).',
      'Verifica nivel de fluido de dirección hidráulica y líquido limpiaparabrisas.'
    ],
    note: 'Nota: La transmisión CVT2 no trae varilla convencional de usuario; su nivel se verifica por temperatura en TCM.'
  }
];