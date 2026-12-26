-- Pós-parto → Informação: os 13 cartões que só estavam em português passam a ter espanhol e inglês.
-- Só preenche o que está por traduzir (título "-" e texto vazio); o português não muda.

update postpartum_content_cards
set title_es = 'Agarre correcto y posturas para amamantar',
    title_en = 'Correct latch and breastfeeding positions',
    body_es = $t$Un agarre correcto empieza con una buena colocación de la madre y del bebé.

Sigue estos cinco pasos para facilitar una lactancia cómoda y eficaz.

Paso 1 — Preparar a la madre

- Elegir una postura cómoda.
- Apoyar la espalda, los brazos y los pies, si es necesario.
- Mantener los hombros relajados y evitar inclinar el tronco hacia el bebé.

Paso 2 — Colocar al bebé

- Acercar al bebé al cuerpo de la madre.
- Mantener el cuerpo del bebé girado hacia la madre, con su barriga pegada a la barriga materna.
- Mantener la cabeza, el cuello y el tronco alineados.
- Apoyar todo el cuerpo del bebé, y no solo la cabeza.

Paso 3 — Preparar el agarre

- Colocar la nariz del bebé a la altura del pezón.
- Dejar que la cabeza quede ligeramente inclinada hacia atrás.
- Tocar suavemente con el pezón el labio superior del bebé.
- Esperar a que el bebé abra bien la boca.

Paso 4 — Facilitar el agarre al pecho

- Cuando el bebé abra bien la boca, acercarlo al pecho.
- Dejar que la barbilla toque primero el pecho.
- Animar al bebé a abarcar una porción amplia del pecho, incluyendo más cantidad de areola en la parte inferior.

Paso 5 — Observar la toma

- Comprobar si la succión es profunda y rítmica.
- Observar si hay movimientos de deglución.
- Confirmar que la madre está cómoda.
- Comprobar si el bebé mantiene un agarre estable.

Importante: Si el agarre provoca dolor, la madre debe introducir suavemente un dedo limpio en la comisura de la boca del bebé para interrumpir la succión. Después, puede volver a colocarlo e intentarlo de nuevo. El dolor persistente o la aparición de grietas justifican una valoración por un profesional cualificado en lactancia.$t$,
    body_en = $t$A correct latch starts with good positioning of mother and baby.

Follow these five steps for comfortable and effective breastfeeding.

Step 1 — Prepare the mother

- Choose a comfortable position.
- Support the back, arms and feet, if needed.
- Keep the shoulders relaxed and avoid leaning forward towards the baby.

Step 2 — Position the baby

- Bring the baby close to the mother's body.
- Keep the baby's body facing the mother, tummy to tummy.
- Keep the head, neck and body in line.
- Support the baby's whole body, not just the head.

Step 3 — Prepare the latch

- Position the baby's nose level with the nipple.
- Let the head tilt slightly back.
- Gently touch the baby's upper lip with the nipple.
- Wait for the baby to open their mouth wide.

Step 4 — Help the baby latch on

- When the baby opens their mouth wide, bring them to the breast.
- Let the chin touch the breast first.
- Encourage the baby to take a large mouthful of breast, including more of the areola on the lower side.

Step 5 — Watch the feed

- Check that sucking is deep and rhythmic.
- Look for swallowing movements.
- Make sure the mother is comfortable.
- Check that the baby keeps a stable latch.

Important: If the latch is painful, the mother should gently slide a clean finger into the corner of the baby's mouth to break the suction. She can then reposition the baby and try again. Persistent pain or cracked nipples should be assessed by a qualified breastfeeding professional.$t$
where category = 'info' and title_pt = 'Pega correta e posições para amamentar'
  and title_es = '-' and title_en = '-' and body_es is null and body_en is null;

update postpartum_content_cards
set title_es = 'Señales de hambre y saciedad del recién nacido',
    title_en = 'Newborn hunger and fullness cues',
    body_es = $t$El recién nacido comunica sus necesidades mediante pequeños gestos y movimientos. Aprender a reconocer estas señales ayuda a los padres a saber cuándo el bebé tiene hambre o ya está satisfecho.

Señales de hambre:
- Abre la boca y busca el pecho.
- Se lleva las manos a la boca.
- Se chupa los dedos o las manos.
- Hace movimientos de succión con los labios.
- Se muestra más despierto e inquieto.

Atención: El llanto es una señal tardía de hambre. Siempre que sea posible, ofrece el pecho antes de que el bebé empiece a llorar.

Señales de saciedad:
- Disminuye el ritmo de succión.
- Suelta el pecho espontáneamente.
- Cierra la boca o gira la cabeza.
- Relaja el cuerpo y las manos.
- Se muestra tranquilo y satisfecho.

¡Recuerda!

Respeta las señales de tu bebé, ofrece el pecho siempre que muestre hambre y no lo obligues a seguir mamando cuando muestre saciedad.

El seguimiento del peso y de los pañales mojados ayuda a confirmar si está recibiendo suficiente leche.$t$,
    body_en = $t$Newborns communicate their needs through small gestures and movements. Learning to recognise these cues helps parents understand when the baby is hungry or already satisfied.

Hunger cues:
- Opens the mouth and looks for the breast.
- Brings the hands to the mouth.
- Sucks on fingers or hands.
- Makes sucking movements with the lips.
- Becomes more alert and restless.

Note: Crying is a late sign of hunger. Whenever possible, offer the breast before the baby starts to cry.

Fullness cues:
- Sucks more slowly.
- Lets go of the breast on their own.
- Closes the mouth or turns the head away.
- Relaxes the body and hands.
- Looks calm and satisfied.

Remember!

Respect your baby's cues, offer the breast whenever they show hunger and do not force them to keep feeding when they show they are full.

Keeping track of weight and wet nappies helps confirm whether the baby is getting enough milk.$t$
where category = 'info' and title_pt = 'Sinais de fome e saciedade do recém-nascido'
  and title_es = '-' and title_en = '-' and body_es is null and body_en is null;

update postpartum_content_cards
set title_es = 'Extracción, conservación y almacenamiento de la leche materna',
    title_en = 'Expressing, preserving and storing breast milk',
    body_es = $t$La extracción de la leche materna permite que el bebé siga recibiendo leche de su madre cuando ella no está presente o cuando es necesario guardar leche para otra ocasión.

1. ¿Cómo extraer la leche materna?
- Lavarse bien las manos antes de empezar.
- Elegir un lugar limpio y cómodo.
- La extracción puede hacerse manualmente o con un sacaleches.
- Utilizar recipientes adecuados, limpios y esterilizados para recoger la leche.

2. ¿Cómo conservar la leche materna?

- La leche debe guardarse en pequeñas cantidades, en recipientes adecuados, debidamente identificados con la fecha de extracción.

Tiempos de conservación:

- A temperatura ambiente (hasta 25 °C): hasta 4 horas.
- En la nevera (4 °C): hasta 4 días.
- En el congelador (-18 °C): hasta 6 meses, preferentemente.

3. ¿Cómo descongelar y utilizar la leche materna?

- Descongelar preferentemente en la nevera.
- También puede descongelarse en agua templada.
- Para calentarla, poner el recipiente en agua templada.
- Agitar suavemente para mezclar los componentes de la leche.
- No utilizar nunca el microondas.
- No volver a congelar la leche una vez descongelada.

¡Recuerda!

Identifica siempre los recipientes con la fecha de extracción y utiliza primero la leche que lleve más tiempo guardada.

Una extracción y una conservación adecuadas ayudan a preservar la calidad y la seguridad de la leche materna para tu bebé.$t$,
    body_en = $t$Expressing breast milk allows the baby to keep receiving their mother's milk when she is not there or when milk needs to be stored for another time.

1. How to express breast milk?
- Wash your hands well before you start.
- Choose a clean, comfortable place.
- Milk can be expressed by hand or with a breast pump.
- Use suitable, clean and sterilised containers to collect the milk.

2. How to preserve breast milk?

- Milk should be stored in small amounts, in suitable containers, clearly labelled with the date it was expressed.

Storage times:

- At room temperature (up to 25 °C): up to 4 hours.
- In the fridge (4 °C): up to 4 days.
- In the freezer (-18 °C): preferably up to 6 months.

3. How to thaw and use breast milk?

- Preferably thaw it in the fridge.
- It can also be thawed in warm water.
- To warm it, place the container in warm water.
- Swirl gently to mix the components of the milk.
- Never use the microwave.
- Do not refreeze milk once it has been thawed.

Remember!

Always label the containers with the date the milk was expressed and use the oldest milk first.

Expressing and storing milk properly helps preserve the quality and safety of breast milk for your baby.$t$
where category = 'info' and title_pt = 'Extração, conservação e armazenamento do leite materno'
  and title_es = '-' and title_en = '-' and body_es is null and body_en is null;

update postpartum_content_cards
set title_es = 'Cómo utilizar el sacaleches',
    title_en = 'How to use a breast pump',
    body_es = $t$El sacaleches permite extraer leche materna de forma manual o eléctrica, y facilita su conservación y su uso cuando la madre no puede amamantar directamente.

1. Antes de empezar

- Lavarse bien las manos.
- Asegurarse de que todas las piezas del sacaleches están limpias y bien montadas.
- Elegir un lugar tranquilo y cómodo.
- Colocarse de forma relajada, con la espalda apoyada.

2. ¿Cómo utilizar el sacaleches?

- Centrar el pezón en el túnel de la copa, asegurándose de que se mueve libremente.
- Empezar con una intensidad de succión baja y cómoda.
- Ajustar la intensidad poco a poco, sin provocar dolor.
- Mantener la extracción mientras la leche fluya cómodamente.
- Si es necesario, ajustar la posición de la copa para evitar el roce o las molestias.

3. Después de la extracción

- Retirar el sacaleches con cuidado.
- Pasar la leche a un recipiente adecuado y limpio, si es necesario.
- Identificar el recipiente con la fecha y la hora de la extracción.
- Guardar la leche siguiendo las recomendaciones de conservación.
- Lavar e higienizar las piezas del sacaleches según las instrucciones del fabricante.

¡Recuerda!

La extracción no debe provocar dolor. La copa debe tener un tamaño adecuado para el pezón y la intensidad de succión debe ser cómoda.

Cada madre tiene un ritmo de extracción diferente. Lo importante es respetar tu cuerpo y utilizar el sacaleches de forma correcta y cómoda.$t$,
    body_en = $t$A breast pump lets you express breast milk manually or electrically, making it easier to store and use when the mother cannot breastfeed directly.

1. Before you start

- Wash your hands well.
- Make sure all the pump parts are clean and correctly assembled.
- Choose a quiet, comfortable place.
- Sit in a relaxed position, with your back supported.

2. How to use the pump?

- Centre the nipple in the tunnel of the breast shield, making sure it moves freely.
- Start with a low, comfortable suction level.
- Increase the suction gradually, without causing pain.
- Keep expressing while the milk is flowing comfortably.
- If needed, adjust the position of the breast shield to avoid friction or discomfort.

3. After expressing

- Remove the pump carefully.
- Transfer the milk to a suitable, clean container, if needed.
- Label the container with the date and time the milk was expressed.
- Store the milk according to the storage recommendations.
- Wash and sanitise the pump parts according to the manufacturer's instructions.

Remember!

Expressing milk should not hurt. The breast shield should be the right size for your nipple and the suction level should be comfortable.

Every mother expresses at a different pace. What matters is respecting your body and using the breast pump correctly and comfortably.$t$
where category = 'info' and title_pt = 'Como utilizar a bomba extratora'
  and title_es = '-' and title_en = '-' and body_es is null and body_en is null;

update postpartum_content_cards
set title_es = 'Ingurgitación mamaria, grietas y dolor en los pezones',
    title_en = 'Breast engorgement, cracked nipples and nipple pain',
    body_es = $t$Durante la lactancia pueden surgir algunas dificultades, como la ingurgitación mamaria, las grietas y el dolor en los pezones. Reconocer estas señales y actuar pronto ayuda a proteger la comodidad de la madre y la continuidad de la lactancia.

1. Ingurgitación mamaria

Ocurre cuando los pechos están excesivamente llenos, tensos, hinchados y doloridos, lo que puede dificultar el agarre del bebé.

¿Qué puedes hacer?

- Amamantar con frecuencia, según las señales de hambre del bebé.
- Aplicar frío local después de las tomas o entre ellas para aliviar la hinchazón y el dolor.
- Si el pecho está muy tenso, extraer manualmente una pequeña cantidad de leche para facilitar el agarre.
- Evitar los masajes profundos o apretar el pecho.

2. Grietas en los pezones

Son pequeñas lesiones o heridas en la piel del pezón, asociadas con frecuencia a dificultades en el agarre o en la colocación del bebé.

¿Qué puedes hacer?

- Comprobar y corregir el agarre y la colocación del bebé.
- Evitar apartar al bebé del pecho sin interrumpir antes la succión.
- Mantener los pezones limpios y secos, sin utilizar productos irritantes.
- Buscar la ayuda de un profesional cualificado en lactancia si las grietas persisten.

3. Dolor en los pezones

Puede aparecer algo de sensibilidad al principio de la lactancia, pero el dolor persistente o intenso no debe considerarse normal.

¿Qué puedes hacer?

- Comprobar si el bebé está haciendo un agarre profundo.
- Probar diferentes posturas para encontrar la más cómoda.
- Evitar insistir en un agarre doloroso.
- Buscar una valoración profesional para identificar la causa del dolor.

¡Recuerda!

La lactancia no debe ser una experiencia de dolor constante. Si tienes dolor intenso, grietas persistentes, fiebre, enrojecimiento localizado o malestar general, busca la valoración de un profesional de la salud.

Pedir ayuda a tiempo puede marcar la diferencia en tu comodidad y en tu experiencia de lactancia.$t$,
    body_en = $t$Some difficulties can come up while breastfeeding, such as breast engorgement, cracked nipples and nipple pain. Recognising these signs and acting early helps protect the mother's comfort and the continuity of breastfeeding.

1. Breast engorgement

This happens when the breasts become too full, tight, swollen and painful, which can make it harder for the baby to latch on.

What can you do?

- Breastfeed often, following the baby's hunger cues.
- Apply something cold to the area after or between feeds to relieve swelling and pain.
- If the breast is very tight, express a small amount of milk by hand to make latching easier.
- Avoid deep massage or squeezing the breast.

2. Cracked nipples

These are small injuries or wounds on the skin of the nipple, often linked to difficulties with the baby's latch or position.

What can you do?

- Check and correct the baby's latch and position.
- Avoid pulling the baby off the breast without breaking the suction first.
- Keep the nipples clean and dry, without using irritating products.
- Seek help from a qualified breastfeeding professional if the cracks persist.

3. Nipple pain

Some tenderness can appear at the start of breastfeeding, but persistent or intense pain should not be considered normal.

What can you do?

- Check that the baby has a deep latch.
- Try different positions to find the most comfortable one.
- Avoid continuing with a painful latch.
- Seek a professional assessment to identify the cause of the pain.

Remember!

Breastfeeding should not be a constantly painful experience. If you have intense pain, persistent cracks, fever, localised redness or feel generally unwell, seek an assessment from a health professional.

Asking for help early can make a difference to your comfort and your breastfeeding experience.$t$
where category = 'info' and title_pt = 'Ingurgitamento mamário, fissuras e dor nos mamilos'
  and title_es = '-' and title_en = '-' and body_es is null and body_en is null;

update postpartum_content_cards
set title_es = 'Mastitis: síntomas, prevención y cuándo buscar ayuda',
    title_en = 'Mastitis: symptoms, prevention and when to seek help',
    body_es = $t$La mastitis es una inflamación del tejido mamario que puede surgir durante la lactancia. Puede provocar dolor, hinchazón y enrojecimiento en el pecho, acompañados, a veces, de fiebre y malestar general. Reconocer pronto los síntomas es importante para evitar complicaciones.

1. ¿Cuáles son los síntomas?

- Dolor y sensibilidad en una zona del pecho.
- Enrojecimiento y aumento de la temperatura local.
- Hinchazón y sensación de tensión en el pecho.
- Fiebre y escalofríos.
- Cansancio y sensación de malestar general.

2. ¿Cómo ayudar a prevenirla?

- Amamantar según las señales de hambre del bebé.
- Evitar intervalos prolongados o cambios bruscos en el patrón habitual de lactancia.
- Asegurar un agarre adecuado y una transferencia eficaz de leche.
- Evitar los masajes profundos y la compresión excesiva del pecho.
- Utilizar un sujetador cómodo, que no apriete.
- Evitar las extracciones excesivas de leche sin indicación profesional.

3. ¿Qué hacer si aparece mastitis?

- Mantener la lactancia según las necesidades del bebé, si resulta cómodo.
- Aplicar frío local para aliviar el dolor y la hinchazón.
- Descansar y mantener una hidratación adecuada.
- Evitar los masajes vigorosos o intentar vaciar por completo el pecho con extracciones repetidas.
- Buscar una valoración médica para determinar si es necesario un tratamiento específico.

4. ¿Cuándo buscar ayuda?

Debes buscar una valoración médica si presentas:

- Fiebre o escalofríos.
- Dolor y enrojecimiento persistentes o que empeoran.
- Hinchazón importante del pecho.
- Malestar general o síntomas parecidos a los de una gripe.
- Ausencia de mejoría o empeoramiento de los síntomas.

Si tu estado general empeora rápidamente, busca asistencia médica urgente.

¡Recuerda!

La mastitis tiene tratamiento y no significa que tengas que dejar de amamantar. En la mayoría de los casos es posible seguir amamantando, respetando la comodidad de la madre y las indicaciones de los profesionales de la salud.

No ignores los síntomas ni retrases la búsqueda de ayuda.$t$,
    body_en = $t$Mastitis is an inflammation of the breast tissue that can appear while breastfeeding. It can cause pain, swelling and redness in the breast, sometimes with fever and feeling generally unwell. Recognising the symptoms early is important to avoid complications.

1. What are the symptoms?

- Pain and tenderness in one area of the breast.
- Redness and warmth in the area.
- Swelling and a feeling of tightness in the breast.
- Fever and chills.
- Tiredness and feeling generally unwell.

2. How to help prevent it?

- Breastfeed according to the baby's hunger cues.
- Avoid long gaps or sudden changes in your usual breastfeeding pattern.
- Make sure the baby has a good latch and transfers milk effectively.
- Avoid deep massage and too much pressure on the breast.
- Wear a comfortable bra that is not tight.
- Avoid expressing too much milk without professional advice.

3. What to do if mastitis appears?

- Keep breastfeeding according to the baby's needs, if it is comfortable.
- Apply something cold to the area to relieve pain and swelling.
- Rest and stay well hydrated.
- Avoid vigorous massage or trying to empty the breast completely by expressing repeatedly.
- Seek a medical assessment to find out whether specific treatment is needed.

4. When to seek help?

You should seek a medical assessment if you have:

- Fever or chills.
- Pain and redness that persist or get worse.
- Significant swelling of the breast.
- A general feeling of being unwell or flu-like symptoms.
- Symptoms that do not improve or that get worse.

If your general condition gets worse quickly, seek urgent medical care.

Remember!

Mastitis can be treated and does not mean you have to stop breastfeeding. In most cases you can keep breastfeeding, respecting the mother's comfort and the guidance of health professionals.

Do not ignore the symptoms or put off seeking help.$t$
where category = 'info' and title_pt = 'Mastite: sintomas, prevenção e quando procurar ajuda'
  and title_es = '-' and title_en = '-' and body_es is null and body_en is null;

update postpartum_content_cards
set title_es = 'Alimentación durante la lactancia',
    title_en = 'Eating while breastfeeding',
    body_es = $t$Durante la lactancia es importante mantener una alimentación variada, equilibrada y nutritiva, que ayude a la madre a recuperarse del parto y a responder a las necesidades nutricionales de esta etapa.

1. ¿Qué debes comer?

- Frutas y verduras variadas a diario.
- Cereales, preferentemente integrales.
- Fuentes de proteína, como pescado, huevos, carne y legumbres.
- Leche y derivados o alternativas nutricionalmente adecuadas.
- Grasas saludables, como aceite de oliva, frutos secos y aguacate.

2. Hidratación

- Beber agua con regularidad a lo largo del día.
- Tener agua a mano durante las tomas.
- Aumentar la ingesta de líquidos según la sed.

3. Alimentos y bebidas a tener en cuenta

- Limitar el consumo de cafeína.
- Evitar las bebidas alcohólicas; la opción más segura es no consumir alcohol durante la lactancia.
- Tener cuidado con el consumo de pescados con alto contenido de mercurio.
- Evitar las dietas restrictivas sin seguimiento profesional.

4. ¿Es necesario evitar determinados alimentos?

No es necesario excluir alimentos específicos de la alimentación solo por estar amamantando. En la mayoría de los casos, la madre puede mantener una alimentación variada, salvo indicación clínica específica.

¡Recuerda!

No necesitas seguir una dieta especial para amamantar. Una alimentación variada, equilibrada y suficiente, acompañada de una buena hidratación, contribuye a tu bienestar y a tu recuperación en el posparto.$t$,
    body_en = $t$While breastfeeding, it is important to keep a varied, balanced and nutritious diet that helps the mother recover from birth and meet the nutritional needs of this stage.

1. What should you eat?

- A variety of fruit and vegetables every day.
- Cereals, preferably wholegrain.
- Sources of protein, such as fish, eggs, meat and pulses.
- Milk and dairy products or nutritionally suitable alternatives.
- Healthy fats, such as olive oil, nuts and avocado.

2. Hydration

- Drink water regularly throughout the day.
- Keep water within reach during feeds.
- Drink more fluids according to your thirst.

3. Food and drinks to be careful with

- Limit your caffeine intake.
- Avoid alcoholic drinks; the safest option is not to drink alcohol while breastfeeding.
- Be careful with fish that are high in mercury.
- Avoid restrictive diets without professional supervision.

4. Do you need to avoid certain foods?

You do not need to cut out specific foods just because you are breastfeeding. In most cases, the mother can keep a varied diet, unless there is a specific clinical indication.

Remember!

You do not need to follow a special diet to breastfeed. A varied, balanced and sufficient diet, together with good hydration, contributes to your wellbeing and postpartum recovery.$t$
where category = 'info' and title_pt = 'Alimentação durante a amamentação'
  and title_es = '-' and title_en = '-' and body_es is null and body_en is null;

update postpartum_content_cards
set title_es = '¿Qué comer en las primeras semanas después del parto?',
    title_en = 'What to eat in the first weeks after birth?',
    body_es = $t$En las primeras semanas después del parto, el cuerpo de la mujer está en recuperación y necesita energía y nutrientes para apoyar la cicatrización, la recuperación física y, cuando corresponda, la lactancia.

Lo más importante es mantener una alimentación variada, equilibrada y suficiente, sin dietas restrictivas.

1. Alimentos que debes priorizar

- Fruta y verdura: aportan vitaminas, minerales y fibra.
- Proteínas: huevos, pescado, carne magra y legumbres, importantes para la recuperación de los tejidos.
- Cereales integrales: avena, arroz integral y pan integral, que aportan energía y fibra.
- Lácteos: leche, yogur y queso, fuentes de calcio y proteína.
- Grasas saludables: aceite de oliva, aguacate y frutos secos.

2. Hidratación

- Beber agua con regularidad a lo largo del día.
- Tener agua a mano durante la lactancia.
- Reforzar la ingesta de líquidos según la sed.

3. Cuidados importantes en la recuperación

- Incluir alimentos ricos en fibra para ayudar a prevenir el estreñimiento.
- Consumir alimentos ricos en hierro, como carne, legumbres y verduras de hoja verde.
- Hacer comidas regulares, según el hambre y la rutina.
- Evitar las dietas restrictivas durante la recuperación posparto.
- Adaptar la alimentación a las necesidades individuales, especialmente después de una cesárea o ante otras condiciones clínicas.

¡Recuerda!

No necesitas una alimentación perfecta, sino una alimentación variada, nutritiva y suficiente. Cuídate, respeta tu ritmo de recuperación y no te olvides de que tú también necesitas que te cuiden.$t$,
    body_en = $t$In the first weeks after birth, a woman's body is recovering and needs energy and nutrients to support healing, physical recovery and, where applicable, breastfeeding.

The most important thing is to keep a varied, balanced and sufficient diet, without restrictive dieting.

1. Foods to prioritise

- Fruit and vegetables: provide vitamins, minerals and fibre.
- Protein: eggs, fish, lean meat and pulses, important for tissue recovery.
- Wholegrains: oats, brown rice and wholegrain bread, which provide energy and fibre.
- Dairy: milk, yogurt and cheese, sources of calcium and protein.
- Healthy fats: olive oil, avocado and nuts.

2. Hydration

- Drink water regularly throughout the day.
- Keep water within reach while breastfeeding.
- Drink more fluids according to your thirst.

3. Important care during recovery

- Include foods rich in fibre to help prevent constipation.
- Eat foods rich in iron, such as meat, pulses and leafy green vegetables.
- Have regular meals, according to your hunger and routine.
- Avoid restrictive diets during postpartum recovery.
- Adapt your diet to your individual needs, especially after a C-section or with other clinical conditions.

Remember!

You do not need a perfect diet, just a varied, nutritious and sufficient one. Take care of yourself, respect your own pace of recovery and do not forget that you need to be cared for too.$t$
where category = 'info' and title_pt = 'O que comer nas primeiras semanas após o parto?'
  and title_es = '-' and title_en = '-' and body_es is null and body_en is null;

update postpartum_content_cards
set title_es = 'Miedo a no ser una buena madre',
    title_en = 'Fear of not being a good mother',
    body_es = $t$La llegada de un bebé trae muchos cambios, emociones y responsabilidades. Es natural sentir inseguridad, miedo a fallar o dudas sobre la capacidad de cuidar del bebé. La maternidad es un aprendizaje diario y no exige que seas perfecta.

1. ¿Qué puedes sentir?

- Miedo a no saber cuidar correctamente del bebé.
- Dudas sobre tus decisiones.
- Inseguridad ante el llanto o las necesidades del bebé.
- Cansancio físico y emocional.
- Sensación de no estar consiguiendo hacerlo todo bien.

2. ¿Cómo afrontar estos sentimientos?

- Acepta que estás aprendiendo y que no tienes que saberlo todo.
- No te compares con otras madres.
- Comparte tus miedos y emociones con alguien de confianza.
- Acepta ayuda en las tareas diarias y en los cuidados del bebé.
- Reserva pequeños momentos para descansar y cuidarte.
- Busca el apoyo de los profesionales de la salud siempre que lo necesites.

3. ¿Cuándo buscar ayuda?

Si la tristeza, la ansiedad, el miedo o la sensación de incapacidad son intensos, persistentes o interfieren en tu día a día y en los cuidados del bebé, busca la ayuda de un profesional de la salud.

Si surgen pensamientos de hacerte daño o de hacer daño al bebé, busca ayuda urgente y no te quedes sola con esa situación.

¡Recuerda!

No necesitas ser una madre perfecta. Necesitas tiempo, apoyo y espacio para aprender.

El vínculo con tu bebé se construye día a día, a través de los cuidados, la presencia y el cariño.

Tú también mereces cuidados. Pedir ayuda es una señal de fortaleza, no de debilidad.$t$,
    body_en = $t$The arrival of a baby brings many changes, emotions and responsibilities. It is natural to feel insecure, afraid of failing or unsure about your ability to care for the baby. Motherhood is something you learn day by day and it does not require you to be perfect.

1. What might you feel?

- Fear of not knowing how to care for the baby properly.
- Doubts about your decisions.
- Insecurity when faced with the baby's crying or needs.
- Physical and emotional tiredness.
- A feeling that you are not managing to do everything well.

2. How to deal with these feelings?

- Accept that you are learning and that you do not have to know everything.
- Do not compare yourself with other mothers.
- Share your fears and emotions with someone you trust.
- Accept help with daily tasks and with caring for the baby.
- Set aside small moments to rest and take care of yourself.
- Seek support from health professionals whenever you need it.

3. When to seek help?

If sadness, anxiety, fear or the feeling of not being able to cope are intense, persistent or interfere with your daily life and with caring for the baby, seek help from a health professional.

If you have thoughts of harming yourself or the baby, seek urgent help and do not face it alone.

Remember!

You do not need to be a perfect mother. You need time, support and room to learn.

The bond with your baby is built day after day, through care, presence and affection.

You deserve care too. Asking for help is a sign of strength, not weakness.$t$
where category = 'info' and title_pt = 'Medo de não ser uma boa mãe'
  and title_es = '-' and title_en = '-' and body_es is null and body_en is null;

update postpartum_content_cards
set title_es = 'Baby blues: ¿qué es y cuánto puede durar?',
    title_en = 'Baby blues: what is it and how long can it last?',
    body_es = $t$El baby blues es una alteración emocional frecuente en los primeros días después del parto. Está asociado a los cambios hormonales, al cansancio, a la falta de sueño y a la adaptación a la maternidad.

Es una fase generalmente temporal, pero puede ser emocionalmente difícil para la madre.

1. ¿Cuáles son las señales más comunes?

- Ganas de llorar sin motivo aparente.
- Mayor sensibilidad emocional.
- Cambios repentinos de humor.
- Irritabilidad y ansiedad.
- Cansancio y dificultad para descansar.
- Sensación de inseguridad o preocupación por el bebé.

2. ¿Cuánto tiempo puede durar?

El baby blues suele aparecer entre el segundo y el tercer día después del parto y tiende a desaparecer espontáneamente antes del final de la segunda semana.

Si los síntomas persisten más de dos semanas, empeoran o interfieren en tu día a día, es importante buscar la valoración de un profesional de la salud, para descartar una depresión posparto u otra dificultad emocional.

3. ¿Cómo puedes cuidarte?

- Descansa siempre que sea posible.
- Acepta la ayuda de la familia y de las personas cercanas.
- Comparte lo que estás sintiendo.
- Evita exigirte demasiado.
- Mantén una alimentación equilibrada y momentos de autocuidado.
- Busca el apoyo de los profesionales de la salud si lo necesitas.

¡Recuerda!

Sentirte más sensible, llorar o tener dudas en los primeros días después del parto no significa que seas una mala madre.

El baby blues es generalmente pasajero y no tienes que pasar por esta fase sola.

Si surgen pensamientos de hacerte daño o de hacer daño al bebé, busca ayuda médica urgente, independientemente del tiempo transcurrido desde el parto.$t$,
    body_en = $t$The baby blues are a common emotional change in the first days after birth. They are linked to hormonal changes, tiredness, lack of sleep and adapting to motherhood.

It is usually a temporary phase, but it can be emotionally challenging for the mother.

1. What are the most common signs?

- Feeling like crying for no apparent reason.
- Greater emotional sensitivity.
- Sudden mood changes.
- Irritability and anxiety.
- Tiredness and difficulty resting.
- Feeling insecure or worried about the baby.

2. How long can it last?

The baby blues usually appear between the second and third day after birth and tend to go away on their own by the end of the second week.

If the symptoms last longer than two weeks, get worse or interfere with your daily life, it is important to seek an assessment from a health professional, to rule out postpartum depression or another emotional difficulty.

3. How can you take care of yourself?

- Rest whenever you can.
- Accept help from family and people close to you.
- Share what you are feeling.
- Avoid asking too much of yourself.
- Keep a balanced diet and make time for self-care.
- Seek support from health professionals if you feel you need it.

Remember!

Feeling more sensitive, crying or having doubts in the first days after birth does not mean you are a bad mother.

The baby blues usually pass and you do not have to go through this phase alone.

If you have thoughts of harming yourself or the baby, seek urgent medical help, no matter how long it has been since the birth.$t$
where category = 'info' and title_pt = 'Baby blues: o que é e quanto pode durar?'
  and title_es = '-' and title_en = '-' and body_es is null and body_en is null;

update postpartum_content_cards
set title_es = '¿Cuándo retomar las relaciones sexuales?',
    title_en = 'When to resume sexual activity?',
    body_es = $t$Después del parto, el cuerpo de la mujer necesita tiempo para recuperarse. La vuelta a la actividad sexual debe ser gradual, respetando la recuperación física, la comodidad y el deseo de cada mujer.

1. ¿Cuándo puedo retomarlas?

- No existe un plazo obligatorio igual para todas las mujeres.
- Muchas mujeres prefieren esperar hasta que termine el sangrado y se sientan recuperadas.
- Después de una cesárea, una episiotomía o desgarros, es importante tener en cuenta la cicatrización y la comodidad.
- Lo más importante es que te sientas física y emocionalmente preparada.

2. ¿Qué debes tener en cuenta?

- La lactancia puede provocar cambios hormonales y mayor sequedad vaginal.
- La penetración puede causar alguna molestia en las primeras experiencias.
- Un lubricante a base de agua puede ayudar a reducir la fricción.
- La vuelta debe ser gradual, sin forzar ni ignorar el dolor.
- La comunicación con la pareja es fundamental.

3. ¿Y la anticoncepción?

- Es posible quedarse embarazada antes de que vuelva la primera menstruación.
- La lactancia, por sí sola, no garantiza protección frente a un nuevo embarazo.
- Es importante hablar con un profesional de la salud sobre los métodos anticonceptivos adecuados para el posparto y la lactancia.

4. ¿Cuándo buscar ayuda?

Si sientes dolor persistente durante las relaciones, hemorragia, molestias importantes o dificultades relacionadas con la cicatrización, busca la valoración de un profesional de la salud.

¡Recuerda!

No tienes que retomar las relaciones sexuales por presión o porque haya pasado un determinado número de semanas.

Tu cuerpo necesita tiempo, y tu deseo y tu comodidad deben ser respetados.

La intimidad no tiene un plazo. Respeta tu ritmo y tu recuperación.$t$,
    body_en = $t$After birth, a woman's body needs time to recover. The return to sexual activity should be gradual, respecting each woman's physical recovery, comfort and desire.

1. When can I resume?

- There is no required time frame that is the same for every woman.
- Many women prefer to wait until the bleeding has stopped and they feel recovered.
- After a C-section, episiotomy or tears, it is important to consider healing and comfort.
- The most important thing is that you feel physically and emotionally ready.

2. What should you be aware of?

- Breastfeeding can cause hormonal changes and more vaginal dryness.
- Penetration may cause some discomfort the first few times.
- A water-based lubricant can help reduce friction.
- The return should be gradual, without forcing or ignoring pain.
- Communication with your partner is essential.

3. What about contraception?

- It is possible to get pregnant before your first period returns.
- Breastfeeding alone does not guarantee protection against a new pregnancy.
- It is important to talk to a health professional about contraceptive methods suitable for the postpartum period and breastfeeding.

4. When to seek help?

If you have persistent pain during sex, bleeding, significant discomfort or difficulties related to healing, seek an assessment from a health professional.

Remember!

You do not have to resume sexual activity because of pressure or because a certain number of weeks has passed.

Your body needs time, and your desire and comfort must be respected.

Intimacy has no deadline. Respect your own pace and your recovery.$t$
where category = 'info' and title_pt = 'Quando retomar as relações sexuais?'
  and title_es = '-' and title_en = '-' and body_es is null and body_en is null;

update postpartum_content_cards
set title_es = 'Cuidados del recién nacido: Cólicos y molestias abdominales',
    title_en = 'Newborn care: Colic and tummy discomfort',
    body_es = $t$Los cólicos y las molestias abdominales son frecuentes en los primeros meses de vida. Pueden provocar periodos de llanto, irritabilidad y dificultad para calmar al bebé. Es importante reconocer las señales y darle consuelo, respetando siempre las necesidades del recién nacido.

1. ¿Cuáles son las señales más comunes?

- Llanto intenso y difícil de calmar.
- Barriga aparentemente tensa o distendida.
- Piernas encogidas hacia la barriga.
- Movimientos de agitación y malestar.
- Expulsión de gases.
- Mayor irritabilidad, sobre todo al final del día.

2. ¿Cómo ayudar a aliviar las molestias?

- Coger al bebé en brazos y darle contacto y consuelo.
- Mecer suavemente al bebé.
- Ayudar al bebé a eructar durante la toma o después, si es necesario.
- Hacer movimientos suaves de bicicleta con las piernas.
- Dar un masaje abdominal muy suave, si el bebé está cómodo.
- Comprobar que el agarre y la alimentación van bien.

3. ¿Qué debes evitar?

- Presionar o masajear con fuerza la barriga.
- Dar medicamentos o productos para los cólicos sin orientación profesional.
- Utilizar infusiones u otros preparados sin indicación de un profesional de la salud.
- Dejar llorar al bebé sin intentar entender sus necesidades.

4. ¿Cuándo buscar ayuda?

Debes buscar una valoración médica si el bebé presenta:

- Fiebre, especialmente si tiene menos de tres meses.
- Vómitos verdes o con sangre.
- Sangre en las heces.
- Barriga muy distendida o endurecida.
- Rechazo del alimento o dificultad para alimentarse.
- Somnolencia excesiva o dificultad para despertarse.
- Llanto muy intenso, diferente del habitual o inconsolable.

¡Recuerda!

Los cólicos son generalmente pasajeros y tienden a mejorar con el crecimiento del bebé. Cada bebé tiene su ritmo y necesita brazos, consuelo y paciencia.

Si el llanto es persistente o viene acompañado de otros síntomas, no des por hecho que son solo cólicos. Busca consejo médico.$t$,
    body_en = $t$Colic and tummy discomfort are common in the first months of life. They can cause periods of crying, irritability and difficulty calming the baby. It is important to recognise the signs and offer comfort, always respecting the newborn's needs.

1. What are the most common signs?

- Intense crying that is hard to soothe.
- A tummy that seems tight or bloated.
- Legs pulled up towards the tummy.
- Restless movements and signs of discomfort.
- Passing gas.
- More irritability, especially at the end of the day.

2. How to help relieve the discomfort?

- Hold the baby in your arms and offer contact and comfort.
- Rock the baby gently.
- Help the baby burp during or after the feed, if needed.
- Make gentle cycling movements with the baby's legs.
- Give a very gentle tummy massage, if the baby is comfortable.
- Check that latching and feeding are going well.

3. What should you avoid?

- Pressing or massaging the tummy vigorously.
- Giving medicines or colic products without professional guidance.
- Using teas or other preparations without the advice of a health professional.
- Leaving the baby to cry without trying to understand their needs.

4. When to seek help?

You should seek a medical assessment if the baby has:

- Fever, especially if under three months old.
- Green vomit or vomit with blood.
- Blood in the stools.
- A very bloated or hard tummy.
- Refusal to feed or difficulty feeding.
- Excessive sleepiness or difficulty waking up.
- Crying that is very intense, different from usual or inconsolable.

Remember!

Colic usually passes and tends to improve as the baby grows. Every baby has their own rhythm and needs to be held, comforted and treated with patience.

If the crying is persistent or comes with other symptoms, do not assume it is just colic. Seek medical advice.$t$
where category = 'info' and title_pt = 'Cuidados com o recém-nascido: Cólicas e desconforto abdominal'
  and title_es = '-' and title_en = '-' and body_es is null and body_en is null;

update postpartum_content_cards
set title_es = 'Cuidados del cordón umbilical',
    title_en = 'Umbilical cord care',
    body_es = $t$El cordón umbilical necesita algunos cuidados en los primeros días de vida del bebé para favorecer una cicatrización adecuada y prevenir infecciones. Lo más importante es mantener la zona limpia y seca hasta la caída natural del cordón.

1. ¿Cómo cuidar el cordón umbilical?

- Lavarse bien las manos antes de tocar el cordón.
- Mantener el cordón limpio y seco.
- Si está sucio, limpiarlo suavemente con agua y secarlo con cuidado con una gasa limpia.
- Doblar el pañal por debajo del cordón para evitar el contacto con la orina.
- Dejar el cordón al aire siempre que sea posible.

2. ¿Cuándo se cae el cordón umbilical?

- Generalmente, el cordón se cae espontáneamente entre los 5 y los 15 días después del nacimiento, aunque puede tardar un poco más.
- No tirar del cordón ni intentar quitarlo, aunque esté casi suelto.
- Después de la caída, la zona puede presentar una pequeña cantidad de sangre, pero debe cicatrizar progresivamente.

3. ¿Qué debes evitar?

- Tirar del cordón o arrancarlo.
- Aplicar alcohol, cremas, polvos u otros productos sin indicación de los profesionales de la salud.
- Mantener la zona húmeda o cubierta por un pañal apretado.
- Intentar acelerar la caída del cordón.

4. ¿Cuándo buscar ayuda?

Debes contactar con un profesional de la salud si observas:

- Enrojecimiento de la piel alrededor del ombligo.
- Hinchazón o aumento de la temperatura local.
- Secreción con pus o mal olor.
- Sangrado persistente.
- Fiebre o cambios en el estado general del bebé.

¡Recuerda!

El cordón umbilical se cae de forma natural, sin necesidad de tirar de él ni de acelerar el proceso.

Mantén la zona limpia y seca y observa cada día la evolución de la cicatrización.$t$,
    body_en = $t$The umbilical cord needs some care in the baby's first days of life to support proper healing and prevent infections. The most important thing is to keep the area clean and dry until the cord falls off naturally.

1. How to care for the umbilical cord?

- Wash your hands well before touching the cord.
- Keep the cord clean and dry.
- If it is dirty, clean it gently with water and dry it carefully with a clean gauze pad.
- Fold the nappy below the cord to avoid contact with urine.
- Leave the cord exposed to the air whenever possible.

2. When does the umbilical cord fall off?

- The cord usually falls off on its own between 5 and 15 days after birth, although it can take a little longer.
- Do not pull or try to remove the cord, even if it is almost loose.
- After it falls off, there may be a small amount of blood in the area, but it should heal gradually.

3. What should you avoid?

- Pulling or tearing off the cord.
- Applying alcohol, creams, powders or other products without the advice of health professionals.
- Keeping the area damp or covered by a tight nappy.
- Trying to make the cord fall off faster.

4. When to seek help?

You should contact a health professional if you notice:

- Redness of the skin around the belly button.
- Swelling or warmth in the area.
- Discharge with pus or a bad smell.
- Persistent bleeding.
- Fever or changes in the baby's general condition.

Remember!

The umbilical cord falls off naturally, with no need to pull it or speed up the process.

Keep the area clean and dry and check every day how the healing is going.$t$
where category = 'info' and title_pt = 'Cuidados com o cordão umbilical'
  and title_es = '-' and title_en = '-' and body_es is null and body_en is null;

-- Se algum ficou por traduzir, a migração para e não grava nada.
do $$
begin
  if exists (select 1 from postpartum_content_cards where category = 'info' and (title_es = '-' or title_en = '-')) then
    raise exception 'há cartões de Informação por traduzir';
  end if;
end $$;
