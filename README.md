# ALARMA MODULADA CON OSCILADOR NE555

**Universidad Nacional Mayor de San Marcos (UNMSM)**  
**Facultad de Ingeniería Eléctrica y Electrónica**  
**Curso:** Métodos Numéricos  
**Docente:** Josue Miranda

**Integrantes:** 
- Estrada Olano Diego Ramiro
- Juarez Poccori Jordy Slayter
- Curi Cule Maria Fernanda
- Ascue Rivas Jorge Luis

## 2026

## 1. Descripción del proyecto

El presente proyecto consiste en la implementación de una alarma modulada utilizando el circuito integrado NE555 en configuración astable, capaz de generar señales eléctricas periódicas cuya frecuencia varía mediante el circuito de control.

El proyecto integra conceptos de electrónica y métodos numéricos mediante el análisis de frecuencias teóricas y experimentales. Para ello, se utilizan mediciones obtenidas de un espectrograma y se aplican técnicas de interpolación polinómica de Lagrange y splines cúbicos naturales.

El objetivo es estudiar el comportamiento de la frecuencia en función del tiempo y representar matemáticamente su variación a partir de los datos experimentales.

## 2. Objetivos

**Objetivo general**

Implementar una alarma modulada basada en el temporizador NE555, aplicando métodos numéricos para analizar y aproximar la variación de su frecuencia.

**Objetivos específicos**

- Implementar un circuito electrónico utilizando el temporizador NE555.
- Obtener mediciones experimentales de frecuencia mediante un espectrograma.
- Calcular las frecuencias teóricas para diferentes valores de resistencia.
- Aplicar interpolación polinómica de Lagrange.
- Construir splines cúbicos naturales para representar la evolución de la frecuencia respecto al tiempo.
- Comparar los resultados teóricos, experimentales e interpolados.
- Analizar las diferencias entre el comportamiento teórico y experimental del circuito.

## 3. Fundamento teórico

El temporizador NE555, configurado en modo astable, genera una señal periódica mediante la carga y descarga de un condensador.

La frecuencia teórica aproximada se calcula mediante:

f = 1.44 / ((R1 + 2R2) × C)

Donde:

- f: frecuencia en Hz.
- R1 y R2: resistencias en ohmios.
- C: capacitancia en faradios.

## Mediciones experimentales
Se obtuvieron mediciones de frecuencia en distintos instantes de tiempo mediante el análisis del espectrograma generado por el circuito.

Las variables estudiadas son:

-Variable independiente: tiempo (s).
-Variable dependiente: frecuencia (Hz).

Resultados experimentales:
- Frecuencia mínima = 1415 Hz
- Frecuencia máxima = 1791 Hz
- Frecuencia promedio ≈ 1637 Hz
- Cantidad de puntos = 105

  A partir de las mediciones se observa que la frecuencia cambia a lo largo del tiempo y presenta un patrón que se repite aproximadamente cada 15 segundos.

## 4. Métodos numéricos

**Interpolación de Lagrange:** permite estimar frecuencias para valores de resistencia intermedios a partir de mediciones conocidas.

**Splines cúbicos:** permiten construir una curva suave por tramos que represente la relación entre resistencia y frecuencia.

**Método de bisección:** permite aproximar una resistencia asociada a una frecuencia objetivo, utilizando una función interpolada y un intervalo adecuado.

## Comparación entre resultados teóricos y experimentales
Con los valores originales del circuito (R2 = 10 kΩ, R3 = 100 kΩ y C1 = 0.01 µF), se obtiene una frecuencia teórica aproximada de:

[
f=685.71\ Hz
]

Sin embargo, el análisis del espectrograma presenta frecuencias entre 1415 Hz y 1791 Hz, con un promedio aproximado de 1637 Hz.

Esta diferencia indica que el comportamiento experimental no coincide con la frecuencia calculada utilizando únicamente los valores nominales originales.

Por ello, es necesario revisar la configuración real del circuito, el mecanismo de variación y las condiciones de medición antes de atribuir la diferencia a una sola causa.

## 5. Prototipo web

Se ha desarrollado un prototipo web que permite importar datos desde Excel y visualizar resultados mediante tres métodos numéricos:

- Interpolación de Lagrange.
- Splines cúbicos naturales.
- Método de bisección.

La página incluye representaciones gráficas, ecuaciones y tablas de resultados.

**Estado:** pendiente de integrar los archivos del prototipo web al repositorio y verificar su funcionamiento con los datos experimentales definitivos.

## 6. Estructura del repositorio

- `web/`: archivos de la página web.
- `datos/`: mediciones experimentales y archivos Excel.
- `imagenes/`: fotografías del circuito.
- `documentacion/`: informes y avances del proyecto.

## 7. Integrantes

- Diego Ramiro Estrada Olano.
- Jordy Slayter Juarez Poccori.
- María Fernanda Curi Cule.
- Jorge Luis Ascue Rivas.

## 8. Estado del proyecto

- [x] Primer avance y descripción del proyecto.
- [x] Construcción del prototipo físico.
- [x] Creación del repositorio GitHub.
- [x] Desarrollo preliminar de la página web.
- [ ] Incorporación del código web al repositorio.
- [ ] Incorporación y verificación de mediciones experimentales.
- [ ] Validación de los resultados numéricos.
- [ ] Integración final de la documentación.


## Evidencias del prototipo experimental

### Montaje del circuito NE555

El prototipo de la caja musical fue implementado
en una protoboard, integrando el circuito electrónico,
la alimentación y los altavoces.

![Prototipo NE555](imagenes/prototipo_ne555.jpeg)

### Análisis de frecuencias

Se realizó un análisis del sonido generado por
la caja musical mediante un espectrograma,
obteniendo mediciones de tiempo y frecuencia.

![Espectrograma](imagenes/espectrograma.jpeg)

### Video del funcionamiento del prototipo

Se presenta una demostración experimental del funcionamiento de la caja musical implementada con el circuito NE555.

[Ver video del prototipo](imagenes/funcionamiento_ne555.mp4)

## Aplicación web de métodos numéricos

Se desarrolló una aplicación web interactiva para analizar las mediciones experimentales de tiempo y frecuencia obtenidas de la caja musical con NE555.

La aplicación permite cargar archivos Excel y utilizar tres métodos numéricos:

- **Interpolación de Lagrange:** estimación de frecuencias en tiempos intermedios.
- **Splines cúbicos:** representación continua de la frecuencia en función del tiempo.
- **Método de bisección:** búsqueda del instante aproximado en el que se alcanza una frecuencia objetivo.

### Acceso a la aplicación

[**Abrir página web del proyecto**](https://diegodec.github.io/caja-musical-ne555/web/)

## Documentación del proyecto

- [Primer avance](documentacion/Primer_Avance_Caja_Musical.docx)
- [Informe de frecuencias y métodos numéricos](documentacion/Proyecto_Frecuencia_Metodos_Numericos%20f.docx)
- [Informe final](documentacion/informe%20final%20de%20Proyecto_Frecuencia_Metodos_Numericos.docx.pdf)
## Evidencias experimentales

- [Fotografía del prototipo](imagenes/prototipo_ne555.jpeg)
- [Espectrograma de frecuencias](imagenes/espectrograma.jpeg)
- [Video del funcionamiento](imagenes/funcionamiento_ne555.mp4)

## Conclusión

El proyecto permitió integrar conocimientos de electrónica y métodos numéricos mediante la implementación de una alarma modulada con el circuito NE555.

A partir de las mediciones experimentales se aplicaron los métodos de interpolación de Lagrange y splines cúbicos naturales para aproximar la relación entre frecuencia y tiempo.

De esta manera, se demuestra la utilidad de los métodos numéricos para analizar datos experimentales y representar matemáticamente el comportamiento de un sistema electrónico.
