# umh8715 · Plan de negocios y emprendimiento

Laboratorios interactivos de **Plan de negocios y emprendimiento** (UMH 8715, optativa, 3 ECTS, impartida en inglés), Máster Erasmus Mundus EMOTION en Ciencias en Salud y Cuidado de la Piel. Aplicación web de un solo fichero (`index.html`): funciona en el navegador, sin cuenta, sin servidor y sin clave de IA.

**Usar la app:** https://campusia-emotionmaster.github.io/umh8715/

**Idiomas:** inglés (por defecto), español y portugués; selector en la barra superior (o `?lang=es` / `?lang=pt`). Un laboratorio concreto se abre con `?lab=``mercado`, `swot`, `mkt`, `flujo`, `riesgo` o `pitch`.

> *English summary.* Six interactive labs on the calculations behind a business plan in the skin care sector (market size with TAM, SAM and SOM, weighted SWOT, conversion funnel, cost per channel and optimal price, cash plan and funding need, decisions under risk, and preparing the pitch with the weights of the final mark). Each follows predict → experiment → explain → practise. All data are simulated; challenges are generated and marked by code; each numerical simulator offers the equivalent R code. Optional Socratic AI tutor with the student's own key. Teaching content beyond the official UMH objectives is a proposal pending review by the teaching staff. Formulas are teaching models, not financial or legal advice.

## Qué hace

Cada laboratorio sigue el ciclo: **predice** (pre-test, el simulador queda bloqueado hasta entonces) → **experimenta** → **explica** (el código señala conceptos clave, sin nota) → **practica** (retos nuevos generados por código con semilla, solución calculada y feedback inmediato).

| Laboratorio | Qué se hace | Qué calcula o comprueba el código |
|---|---|---|
| Mercado | Dimensionar un mercado de arriba abajo (TAM, SAM, SOM) y de abajo arriba | Encadenado de porcentajes, caída del SOM cuando cada factor baja, ingresos del SOM, clientes de abajo arriba y su cociente con la cifra de arriba abajo |
| DAFO | Ponderar doce factores de un proyecto ficticio y situarlo en un cuadrante | Puntos importancia × intensidad, saldos interno y externo, estrategia ofensiva, defensiva, de reorientación o de supervivencia |
| Comercializar | Seguir el embudo de clientes, comparar dos canales y fijar el precio | Conversiones encadenadas, coste de adquisición por canal, margen y precio que maximiza el beneficio con demanda lineal |
| Tesorería | Proyectar la caja mes a mes | Flujo neto, caja acumulada, necesidad de financiación, primer mes sin pérdidas, efecto de los costes fijos |
| Riesgo | Decidir con incertidumbre y colchón de caja | Valor esperado, probabilidad conjunta de hitos independientes, ingreso esperado con escenarios y colchón con distribución normal |
| Presentar | Preparar el tiempo y los pesos de la exposición | Palabras, ritmo y segundos por diapositiva, reparto del tiempo y nota final 30 % memoria, 50 % exposición, 20 % respuestas |

Además: ruta adaptativa explicable (BKT con olvido, semivida de 14 días), repaso espaciado e intercalado (cajas de Leitner), progreso con ganancia normalizada de Hake, panel del profesorado (`labs.json` validado y análisis de registros anónimos), ejemplo de demostración, y **código en R equivalente y datos en CSV** en los simuladores numéricos.

## Contenido y revisión

Los seis objetivos de la asignatura y los resultados de aprendizaje de la ficha (RA 3, con sus dos enunciados) son los **literales de la ficha de la UMH** (asignatura 8715, validada el 26/06/2026). **Los temas del programa, los textos, los retos, las pistas y los parámetros de los modelos son propuestas pendientes de revisión por el profesorado**, y la app lo indica en pantalla. Los datos de los ejemplos son **simulados**.

### Qué cubre y qué no

- **Cubre** de forma parcial los objetivos de la ficha 1, 3, 4, 5 y 6 (concepto y enfoque del negocio, investigación de mercado, DAFO, modelo y plan de negocio, presentación) y el primer enunciado del resultado de aprendizaje 3 (ideas nuevas): la parte de cálculo y criterio que se puede practicar sin un caso real. Del objetivo 2 (resumen ejecutivo) solo practica el reparto del tiempo y de las palabras de la exposición, no su redacción.
- **No cubre** la unidad 5 (red de empresarios), el segundo enunciado del RA 3 (estrategias de sostenibilidad), las charlas de profesionales, la defensa del plan de negocio ante el comité externo (100 % de la nota: 30 % memoria, 50 % exposición, 20 % respuestas) ni la redacción del propio plan. Los pesos 30/50/20 se usan solo para practicar el cálculo de la nota; las notas reales las pone el comité.
- **No hay** empresas, mercados, canales ni cifras reales: todo es ficticio. Las fórmulas (TAM-SAM-SOM, DAFO ponderado, demanda lineal, valor esperado, colchón con distribución normal) y el 5 como referencia de aprobado son **modelos docentes**: **no son asesoramiento financiero ni jurídico** y no sustituyen a un profesional cualificado para decidir sobre una empresa o una inversión reales.
- **Aviso sobre la ficha:** los resultados de aprendizaje 1 y 2 figuran vacíos y el RA 3 recoge dos enunciados; la ficha dedica además parte del tiempo a las presentaciones del trabajo tutorizado de la asignatura 8713, que esta app no trabaja.

## Cómo se usa la IA

Opcional. Sin clave hay pistas graduadas. Con la clave propia del estudiante (OpenAI, Google Gemini o Anthropic Claude) se activa un tutor socrático inspirado en Kestin et al. (2025, *Scientific Reports* 15:17458, doi:10.1038/s41598-025-97652-6). Recibe la solución resuelta para orientarse y el código elimina de su respuesta las frases que la revelen. El tutor no da por válida ninguna decisión real.

## Privacidad

Todo se guarda solo en el navegador. Solo con el tutor sale hacia el proveedor el reto, su solución y lo que escribe el estudiante, con correos, teléfonos e identificadores enmascarados (no los nombres propios) y tras un aviso con muestra del envío. El registro para investigación se exporta solo si el estudiante lo decide (seudónimo aleatorio, sin hora exacta, sin textos salvo que lo marque) con diccionario de datos.

## Límites

- Modelos docentes simplificados con datos simulados: sirven para razonar y practicar el cálculo, no para decidir sobre una empresa, una financiación o una inversión reales.
- El plan de tesorería no modela impuestos, financiación ni estacionalidad; la simulación del colchón supone gastos mensuales independientes con distribución normal.
- La detección de conceptos busca palabras y sinónimos; no evalúa si el razonamiento es correcto. El filtro del tutor reduce, no elimina, el riesgo de que revele la respuesta.
- Estado de las pruebas: la lógica (embudo de mercado, DAFO, conversiones y precio óptimo, flujo de caja, valor esperado y colchón de caja, reparto del tiempo y nota ponderada, generación y corrección de retos, dominio, agregación y validación de `labs.json`) está probada en Node; la interfaz se ha comprobado en el navegador. No se ha probado con clave de IA real ni con estudiantes.

## Referencias principales

Gompers y Lerner (2001) doi:10.1257/jep.15.2.145 · Helms y Nixon (2010) doi:10.1108/17554251011064837 · Kahneman y Tversky (1979) doi:10.2307/1914185 · Tauroza y Allison (1990) doi:10.1093/applin/11.1.90 · Hawkins y Wing · McAdam · Pinson · Kestin et al. (2025) doi:10.1038/s41598-025-97652-6 · Roediger y Karpicke (2006) · Cepeda et al. (2006) · Dunlosky et al. (2013) · Corbett y Anderson (1995) · Hake (1998).

## Investigación

La app produce datos y análisis descriptivo; **no** produce por sí sola evidencia publicable. Para publicar hacen falta la aprobación del Órgano Evaluador de Proyectos (OEP) de la UMH, el consentimiento informado, el RGPD y, idealmente, un diseño prerregistrado en OSF con grupo de comparación.

## Adoptarla en otra universidad o asignatura

Cambiar `src/curriculum.js` y `src/labs.js`, traducir en `src/i18n.js`, montar con `python3 build.py` y comprobar con `node tests/nucleo_test.cjs` y `node tests/retos_test.cjs`.

## Autoría

Fernando Borrás Rocher ([0000-0002-5519-4573](https://orcid.org/0000-0002-5519-4573)), Antonio Ferrer-Montiel ([0000-0002-2973-6607](https://orcid.org/0000-0002-2973-6607), responsable de la asignatura), Asia Fernández-Carvajal ([0000-0003-2741-1427](https://orcid.org/0000-0003-2741-1427)) y Enrique Barrajón-Catalán ([0000-0001-8113-0795](https://orcid.org/0000-0001-8113-0795)), Universidad Miguel Hernández de Elche. Roles CRediT y conformidad de cada autor con la licencia: pendientes de confirmar antes de la publicación.

## Licencia y cita

Código bajo licencia MIT (`LICENSE`). [![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25540682.svg)](https://doi.org/10.5281/zenodo.25540682)

Borrás Rocher, F., Ferrer-Montiel, A., Fernández-Carvajal, A. y Barrajón-Catalán, E. (2026). *umh8715: interactive labs for business plan and entrepreneurship (EMOTION Erasmus Mundus Master)* (versión 1.0.0) [Software]. El DOI 10.5281/zenodo.25540682 reúne todas las versiones; el de la versión 1.0.0 es 10.5281/zenodo.25540683. Los metadatos de cita están en `CITATION.cff`.
