-- Exercícios em 3 línguas. O espanhol (name, instructions, common_mistakes, tips) é o texto original e
-- não muda; o português e o inglês ficam em colunas à parte. Vazio = o cliente vê o espanhol.
alter table exercises
add column name_pt text,
add column name_en text,
add column instructions_pt text,
add column instructions_en text,
add column common_mistakes_pt text,
add column common_mistakes_en text,
add column tips_pt text,
add column tips_en text;

-- Sem mexer na data de alteração dos exercícios.
alter table exercises disable trigger set_updated_at;

update exercises e
set
  name_pt = t.name_pt,
  name_en = t.name_en,
  instructions_pt = t.instructions_pt,
  instructions_en = t.instructions_en,
  common_mistakes_pt = t.common_mistakes_pt,
  common_mistakes_en = t.common_mistakes_en,
  tips_pt = t.tips_pt,
  tips_en = t.tips_en
from (values
  ('8132e0c4-f661-4243-810e-21f0d66f3068', $t$Abdominais com roda, de joelhos$t$, $t$Ab wheel rollout on knees$t$,
   $t$Ajoelha-te com a roda abdominal à tua frente e segura as pegas com as duas mãos, mantendo os braços estendidos. Ativa o core e faz uma ligeira retroversão da bacia para manter a zona lombar neutra. Desliza a roda lentamente para a frente, estendendo as ancas e os ombros de forma controlada, sem perder a tensão abdominal nem arquear a zona lombar. Vai apenas até onde consigas controlar, mantendo uma posição estável. Contrai intensamente o abdómen e regressa à posição inicial com uma flexão controlada da anca e da coluna, evitando dar impulso com os braços. Mantém uma execução lenta e precisa durante todo o movimento.$t$,
   $t$Kneel with the ab wheel in front of you and hold the handles with both hands, keeping your arms straight. Brace your core and tuck your pelvis slightly to keep your lower back neutral. Roll the wheel forward slowly, extending your hips and shoulders under control, without losing abdominal tension or arching your lower back. Only go as far as you can control while keeping a stable position. Contract your abs hard and return to the starting position with a controlled flexion of the hips and spine, without pulling with your arms. Keep the whole movement slow and precise.$t$,
   $t$• Arquear demasiado a zona lombar.
• Perder a tensão do abdómen durante a extensão.
• Usar impulso para regressar à posição inicial.
• Ir para além da amplitude que consegues controlar.
• Fazer o movimento demasiado depressa.
• Elevar ou adiantar demasiado os ombros.
• Suster a respiração durante toda a execução.$t$,
   $t$• Arching the lower back too much.
• Losing abdominal tension during the extension.
• Using momentum to return to the starting position.
• Going beyond the range you can control.
• Performing the movement too fast.
• Raising the shoulders or pushing them too far forward.
• Holding your breath throughout the exercise.$t$,
   $t$Inspira enquanto a roda avança. Expira de forma controlada enquanto ativas o abdómen e regressas à posição inicial. Mantém o core em tensão durante todo o movimento e evita suster a respiração.$t$,
   $t$Breathe in as the wheel rolls forward. Breathe out under control as you engage your abs and return to the starting position. Keep your core tight throughout the movement and avoid holding your breath.$t$),
  ('19460b0d-2be9-44ee-83c9-306d9f629b1b', $t$Abdução da anca na máquina (abrir)$t$, $t$Hip abduction machine (opening)$t$,
   $t$Senta-te na máquina com as costas apoiadas no encosto e as pernas colocadas nas almofadas laterais. Empurra as pernas para fora (afastando-as) de forma controlada e volta à posição inicial sem deixar o peso cair de repente.$t$,
   $t$Sit in the machine with your back against the pad and your legs against the side pads. Push your legs outward (apart) under control, then return to the starting position without letting the weight drop.$t$,
   $t$Usar impulso ou balanço do tronco. Fazer um percurso muito curto. Deixar cair o peso depressa no regresso.$t$,
   $t$Using momentum or swinging the torso. Using a very short range of motion. Letting the weight drop quickly on the way back.$t$,
   $t$Controla sobretudo a fase de regresso (quando as pernas se juntam): é onde mais se trabalha o glúteo médio.$t$,
   $t$Focus on controlling the return phase (when the legs come together): this is where the gluteus medius works the most.$t$),
  ('cde91871-fd5c-4f91-9995-b4982131f1b0', $t$Abdução da anca na polia, de pé$t$, $t$Standing cable hip abduction$t$,
   $t$Coloca uma tornozeleira na perna mais afastada da polia e fica de pé ao lado da máquina.
Segura-te à estrutura com uma mão para manter a estabilidade e adota uma postura direita.
Mantém a perna de apoio ligeiramente fletida e o abdómen ativo.
Leva a perna de trabalho para fora, para o lado, fazendo uma abdução da anca.
Eleva a perna de forma controlada, sem rodar a bacia nem inclinar o tronco.
Faz uma breve pausa no final do movimento, mantendo a tensão.
Regressa lentamente à posição inicial, controlando a resistência da polia.
Completa as repetições e troca de perna.$t$,
   $t$Attach an ankle strap to the leg furthest from the pulley and stand side-on to the machine.
Hold the frame with one hand for stability and stand tall.
Keep your supporting leg slightly bent and your abs engaged.
Move your working leg out to the side, performing a hip abduction.
Raise the leg under control, without rotating your pelvis or leaning your torso.
Pause briefly at the end of the movement, keeping the tension.
Return slowly to the starting position, controlling the resistance of the cable.
Complete the reps and switch legs.$t$,
   $t$Balançar o corpo para ganhar impulso.
Inclinar demasiado o tronco para o lado contrário.
Virar a ponta do pé para fora para compensar o movimento.
Rodar a bacia em vez de mover a perna a partir da anca.
Usar demasiado peso e perder o controlo.
Fazer o movimento demasiado depressa.
Elevar a perna para além da amplitude que permite manter a bacia estável.$t$,
   $t$Swinging the body to gain momentum.
Leaning the torso too far to the opposite side.
Turning the toes outward to compensate for the movement.
Rotating the pelvis instead of moving the leg from the hip.
Using too much weight and losing control.
Performing the movement too fast.
Raising the leg beyond the range that lets you keep the pelvis stable.$t$,
   $t$Respiração:
Inspira enquanto trazes lentamente a perna de volta à posição inicial.
Expira enquanto levas a perna para fora contra a resistência.
Mantém uma respiração fluida e evita suster o ar durante as repetições.$t$,
   $t$Breathing:
Breathe in as you slowly bring the leg back to the starting position.
Breathe out as you move the leg outward against the resistance.
Keep your breathing smooth and avoid holding your breath during the reps.$t$),
  ('d5a1ffa0-ab18-429e-8c23-4e0e6e7c8ac1', $t$Abdução lateral da anca, deitada de lado$t$, $t$Side-lying hip abduction$t$,
   $t$Deita-te de lado com as pernas estendidas e alinhadas com o corpo. Apoia a cabeça no braço de baixo e coloca a mão de cima à frente do corpo para manter a estabilidade. Ativa suavemente o abdómen e mantém a bacia estável. Eleva lentamente a perna de cima em direção ao teto, sem rodar a anca nem levar a perna para a frente. Faz uma breve pausa em cima e desce de forma controlada até à posição inicial.$t$,
   $t$Lie on your side with your legs straight and in line with your body. Rest your head on your lower arm and place your top hand in front of your body for stability. Gently engage your abs and keep your pelvis stable. Slowly raise your top leg towards the ceiling, without rotating your hip or bringing the leg forward. Pause briefly at the top and lower under control to the starting position.$t$,
   $t$Rodar a bacia para trás, balançar a perna, elevá-la demasiado perdendo a posição da anca, levar a perna para a frente ou fazer o movimento com impulso.$t$,
   $t$Rotating the pelvis backward, swinging the leg, raising it too high and losing the hip position, bringing the leg forward or using momentum.$t$,
   $t$Inspira durante a descida e expira enquanto elevas a perna. Mantém uma respiração fluida e evita suster o ar.$t$,
   $t$Breathe in on the way down and breathe out as you raise the leg. Keep your breathing smooth and avoid holding your breath.$t$),
  ('0e813041-fbaf-42e4-b15f-70ee9e387022', $t$Abertura de costas com banda elástica$t$, $t$Resistance band pull-apart$t$,
   $t$Coloca a banda elástica à altura dos ombros e segura-a com as duas mãos. Mantém o tronco direito, o abdómen ativado e os braços estendidos à frente do corpo. Abre os braços de forma controlada, levando as mãos para os lados até aproximar as omoplatas. Mantém uma ligeira flexão dos cotovelos e evita elevar os ombros. Regressa lentamente à posição inicial, mantendo a tensão da banda durante todo o movimento.$t$,
   $t$Hold the resistance band at shoulder height with both hands. Keep your torso upright, your abs engaged and your arms extended in front of your body. Open your arms under control, moving your hands out to the sides until your shoulder blades come together. Keep a slight bend in your elbows and avoid raising your shoulders. Return slowly to the starting position, keeping tension on the band throughout the movement.$t$,
   $t$Elevar os ombros durante o movimento.
Fazer o exercício com impulso ou movimentos bruscos.
Fletir demasiado os cotovelos.
Arquear demasiado a zona lombar.
Perder a tensão da banda ao voltar à posição inicial.
Adiantar a cabeça ou adotar uma postura incorreta.$t$,
   $t$Raising the shoulders during the movement.
Using momentum or jerky movements.
Bending the elbows too much.
Arching the lower back too much.
Losing tension on the band when returning to the starting position.
Pushing the head forward or using poor posture.$t$,
   $t$Respiração:
Inspira de forma controlada durante a abertura dos braços e expira ao regressar lentamente à posição inicial. Mantém uma respiração contínua, evitando suster o ar durante o exercício.$t$,
   $t$Breathing:
Breathe in under control as you open your arms and breathe out as you slowly return to the starting position. Breathe continuously and avoid holding your breath during the exercise.$t$),
  ('54abe554-de77-4cc1-bf27-51505668028a', $t$Adução da anca na máquina (fechar)$t$, $t$Hip adduction machine (closing)$t$,
   $t$Senta-te na máquina com a bacia bem apoiada no encosto. Ajusta a posição inicial para que as pernas comecem abertas de forma confortável e coloca as coxas contra os apoios almofadados. Ativa o abdómen e mantém o tronco estável. Fecha as pernas de forma controlada, usando principalmente os músculos adutores, até chegares a uma contração completa e confortável. Mantém brevemente a posição final e regressa lentamente à posição inicial, controlando a abertura das pernas e mantendo a tensão muscular durante todo o percurso.$t$,
   $t$Sit in the machine with your pelvis firmly against the back pad. Adjust the starting position so your legs begin comfortably open and place your thighs against the padded supports. Engage your abs and keep your torso stable. Close your legs under control, using mainly your adductors, until you reach a full and comfortable contraction. Hold the end position briefly and return slowly to the starting position, controlling the opening of your legs and keeping muscle tension throughout the whole range.$t$,
   $t$• Usar demasiado peso.
• Fazer o movimento com impulso.
• Abrir as pernas demasiado depressa durante a fase excêntrica.
• Reduzir o percurso para mover mais peso.
• Relaxar completamente os músculos na posição inicial.
• Mexer o tronco para ganhar impulso.$t$,
   $t$• Using too much weight.
• Using momentum.
• Opening the legs too fast during the eccentric phase.
• Shortening the range to move more weight.
• Fully relaxing the muscles in the starting position.
• Moving the torso to gain momentum.$t$,
   $t$Respiração:
Inspirar durante a abertura · Expirar durante o fecho$t$,
   $t$Breathing:
Breathe in as you open · Breathe out as you close$t$),
  ('3bd966fb-bbca-41b6-862c-e513bbf4e765', $t$Abertura do joelho fletido (Bent-Knee Fall-Out)$t$, $t$Bent-Knee Fall-Out$t$,
   $t$Posição inicial: Deita-te de barriga para cima numa superfície confortável, com os joelhos fletidos, os pés apoiados no chão e afastados à largura das ancas.

Execução:

Mantém a coluna em posição neutra e a bacia estável.
Inspira suavemente para preparar o movimento.
Ao expirar, deixa um joelho abrir lentamente para fora, sem levantar o pé do chão.
Evita que a bacia rode ou que a zona lombar perca a sua posição natural.
Traz lentamente o joelho de volta ao centro.
Alterna as pernas, mantendo uma respiração fluida.

Dosagem inicial: 6-8 repetições por lado, 1-2 séries, com movimentos lentos e controlados.

Objetivo: Melhorar o controlo lombopélvico, a coordenação respiratória e a estabilidade abdominal durante o movimento dos membros inferiores.$t$,
   $t$Starting position: Lie on your back on a comfortable surface, with your knees bent and your feet flat on the floor, hip-width apart.

Execution:

Keep your spine neutral and your pelvis stable.
Breathe in gently to prepare for the movement.
As you breathe out, let one knee open slowly to the side without lifting your foot off the floor.
Don't let your pelvis rotate or your lower back lose its natural position.
Slowly bring the knee back to the centre.
Alternate legs while keeping your breathing smooth.

Starting dose: 6-8 reps per side, 1-2 sets, with slow, controlled movements.

Goal: Improve lumbopelvic control, breathing coordination and abdominal stability while the legs are moving.$t$,
   $t$- Rodar ou inclinar a bacia ao abrir o joelho.

- Arquear demasiado a zona lombar.

- Abrir o joelho para além da amplitude que consegues controlar.

- Suster a respiração durante o exercício.

- Fazer movimentos rápidos ou bruscos.

- Contrair demasiado o abdómen ou empurrar o soalho pélvico para baixo.

- Continuar apesar de sentir dor, pressão vaginal, peso ou perdas de urina.$t$,
   $t$- Rotating or tilting the pelvis as the knee opens.

- Arching the lower back too much.

- Opening the knee beyond the range you can control.

- Holding your breath during the exercise.

- Making fast or jerky movements.

- Contracting the abs too hard or pushing down on the pelvic floor.

- Carrying on despite pain, vaginal pressure, heaviness or urine leakage.$t$,
   $t$CHAVE PROFISSIONAL – RECUPERAÇÃO PÓS-PARTO

Dá prioridade à qualidade do movimento e não à amplitude.
Coordena a abertura do joelho com uma expiração suave.
Mantém uma respiração natural, sem bloquear o abdómen.
Procura uma ativação abdominal profunda e suave, evitando empurrar em direção ao soalho pélvico.
Começa com uma amplitude pequena e progride de acordo com o controlo motor.
Se surgirem sintomas de disfunção do soalho pélvico, dor ou pressão abdominal, suspende o exercício e pede uma avaliação especializada.

Critério de progressão: Aumentar primeiro o controlo e a estabilidade, depois a amplitude de movimento e, por fim, o volume de trabalho.

Importante: O início depende da recuperação individual, do tipo de parto, da cicatrização e da avaliação clínica.$t$,
   $t$PROFESSIONAL KEY – POSTPARTUM RECOVERY

Put quality of movement before range.
Coordinate the opening of the knee with a gentle breath out.
Keep your breathing natural, without bracing your abdomen.
Aim for a deep, gentle abdominal activation, without pushing down towards the pelvic floor.
Start with a small range and progress according to your motor control.
If you notice symptoms of pelvic floor dysfunction, pain or abdominal pressure, stop the exercise and ask for a specialist assessment.

Progression criteria: Increase control and stability first, then range of motion and finally training volume.

Important: When to start depends on individual recovery, type of birth, healing and clinical assessment.$t$),
  ('68983c67-2bec-478c-a09d-4f07de314c06', $t$Basculação pélvica$t$, $t$Pelvic tilt$t$,
   $t$- Deita-te de barriga para cima com os joelhos fletidos e os pés apoiados no chão.

- Contrai suavemente o abdómen.

- Leva a bacia para trás, tentando encostar a zona lombar ao chão.

- Mantém a posição 3-5 segundos.

- Relaxa e volta à posição inicial.$t$,
   $t$- Lie on your back with your knees bent and your feet flat on the floor.

- Gently engage your abs.

- Tilt your pelvis backward, trying to press your lower back into the floor.

- Hold the position for 3-5 seconds.

- Relax and return to the starting position.$t$,
   $t$- Elevar os glúteos do chão (isso transformaria o movimento numa ponte de glúteos).

- Fazer o movimento de forma brusca ou excessiva.

- Suster a respiração durante a contração.

- Contrair demasiado os glúteos ou empurrar com os pés.

- Criar tensão desnecessária no pescoço e nos ombros.

- Perder o controlo abdominal durante o movimento.$t$,
   $t$- Lifting the glutes off the floor (this would turn the movement into a glute bridge).

- Making the movement jerky or excessive.

- Holding your breath during the contraction.

- Squeezing the glutes too hard or pushing with the feet.

- Creating unnecessary tension in the neck and shoulders.

- Losing abdominal control during the movement.$t$,
   $t$• Deitada (decúbito): Facilita o retorno venoso e diminui a pressão dos órgãos sobre o soalho pélvico e a ferida cirúrgica. Estar deitada de lado (sobretudo o esquerdo) com uma almofada entre os joelhos otimiza o fluxo sanguíneo, alivia a tensão na cicatriz e reduz o inchaço (edema) nas pernas.$t$,
   $t$• Lying down: Helps venous return and reduces the pressure of the organs on the pelvic floor and the surgical wound. Lying on your side (especially the left) with a pillow between your knees optimises blood flow, relieves tension on the scar and reduces swelling (oedema) in the legs.$t$),
  ('3ee83a79-cea7-42be-a8b2-02055105f878', $t$Bebé feliz$t$, $t$Happy baby$t$,
   $t$Deita-te de barriga para cima num tapete. Flete os joelhos e aproxima-os suavemente do peito.

Segura os pés pela parte de fora, desde que seja confortável, e deixa as ancas abrirem de forma natural.

Mantém os ombros relaxados e as costas apoiadas, sem forçar a zona lombar.

Inspira profundamente e, ao expirar, relaxa a musculatura do abdómen e do soalho pélvico.

Mantém uma respiração tranquila durante todo o exercício. Não forces a abertura das ancas.$t$,
   $t$Lie on your back on a mat. Bend your knees and gently bring them towards your chest.

Hold the outside of your feet, as long as it is comfortable, and let your hips open naturally.

Keep your shoulders relaxed and your back supported, without straining your lower back.

Breathe in deeply and, as you breathe out, relax the muscles of your abdomen and pelvic floor.

Keep your breathing calm throughout the exercise. Don't force your hips open.$t$,
   $t$- Puxar os pés com demasiada força.

- Forçar a abertura das ancas.

- Elevar demasiado a cabeça e os ombros.

- Suster a respiração.

- Criar tensão abdominal desnecessária.

- Provocar pressão, dor ou sensação de peso no soalho pélvico.$t$,
   $t$- Pulling on the feet too hard.

- Forcing the hips open.

- Lifting the head and shoulders too much.

- Holding your breath.

- Creating unnecessary abdominal tension.

- Causing pressure, pain or a feeling of heaviness in the pelvic floor.$t$,
   null,
   null),
  ('c7953bfe-747d-464d-901a-7b84f19ed494', $t$Bicicleta estática$t$, $t$Stationary bike$t$,
   $t$Ajusta a altura do selim para que o joelho mantenha uma ligeira flexão quando o pedal estiver no ponto mais baixo.

Coloca bem os pés nos pedais e prende-os se a bicicleta tiver correias.

Mantém o tronco estável, as costas em posição neutra e os ombros relaxados.

Segura o guiador sem criar demasiada tensão nos braços e nos pulsos.

Começa a pedalar a uma intensidade moderada para preparar os músculos.

Mantém um movimento circular, fluido e contínuo durante todo o exercício.

Regula a resistência e a velocidade de acordo com o objetivo do treino e o teu nível físico.

Mantém uma respiração constante e controlada.

Termina reduzindo progressivamente a intensidade antes de parares.

OBJETIVO: Melhorar a capacidade cardiovascular, a resistência muscular da parte inferior do corpo e a condição física geral.$t$,
   $t$Adjust the saddle height so your knee keeps a slight bend when the pedal is at its lowest point.

Place your feet properly on the pedals and secure them if the bike has straps.

Keep your torso stable, your back neutral and your shoulders relaxed.

Hold the handlebars without creating too much tension in your arms and wrists.

Start pedalling at a moderate intensity to prepare your muscles.

Keep a smooth, continuous circular movement throughout the exercise.

Adjust the resistance and speed to your training goal and fitness level.

Keep your breathing steady and controlled.

Finish by gradually lowering the intensity before you stop.

GOAL: Improve cardiovascular capacity, lower-body muscular endurance and general fitness.$t$,
   $t$Ajustar mal a altura do selim.

Bloquear completamente os joelhos ao pedalar.

Balançar demasiado a bacia e o tronco.

Encolher os ombros e criar tensão no pescoço.

Apoiar demasiado peso do corpo no guiador.

Usar uma resistência excessiva que comprometa a técnica.

Pedalar de forma irregular ou perder o controlo do movimento.

Suster a respiração durante o esforço.

Aumentar bruscamente a intensidade sem aquecimento prévio.$t$,
   $t$Setting the saddle at the wrong height.

Fully locking the knees while pedalling.

Rocking the pelvis and torso too much.

Shrugging the shoulders and creating neck tension.

Putting too much body weight on the handlebars.

Using so much resistance that technique suffers.

Pedalling unevenly or losing control of the movement.

Holding your breath during the effort.

Increasing the intensity suddenly without warming up.$t$,
   $t$Dá sempre prioridade à técnica, antes da velocidade ou da resistência.

Ajusta o selim antes de começar cada sessão.

Usa uma intensidade adaptada à condição física do cliente.

Mantém uma cadência constante e controlada.

Combina blocos de intensidade moderada com intervalos mais exigentes quando o objetivo o permitir.

Usa a perceção subjetiva do esforço para controlar a intensidade.

Evita competir com outras pessoas: trabalha de acordo com as tuas capacidades.

Aumenta progressivamente a duração e a resistência.

Ideal para sessões de aquecimento, trabalho cardiovascular e condicionamento metabólico.$t$,
   $t$Always put technique before speed or resistance.

Adjust the saddle before starting each session.

Use an intensity suited to the client's fitness level.

Keep a steady, controlled cadence.

Combine moderate-intensity blocks with harder intervals when the goal allows it.

Use your rate of perceived exertion to control the intensity.

Avoid competing with others: work according to your own ability.

Gradually increase the duration and resistance.

Ideal for warm-ups, cardiovascular work and metabolic conditioning.$t$),
  ('a8db897c-2efc-4610-9f47-80233d49873d', $t$Bird-Dog$t$, $t$Bird-Dog$t$,
   $t$Posição inicial: Coloca-te de gatas, com as mãos diretamente por baixo dos ombros e os joelhos por baixo das ancas. Mantém a coluna neutra, o abdómen ativo e o olhar dirigido para o chão.

Execução: A partir desta posição, estende ao mesmo tempo um braço para a frente e a perna contrária para trás, procurando criar uma linha estável desde a mão até ao pé. Mantém a bacia e o tronco estáveis, evitando rotações ou inclinações laterais.

Mantém brevemente a posição final e regressa de forma controlada à posição inicial. Alterna os lados, mantendo a mesma qualidade técnica em todas as repetições.

Objetivo técnico: Dá prioridade à estabilidade do tronco e ao controlo da bacia, antes de procurares a máxima amplitude de movimento.$t$,
   $t$Starting position: Get on all fours, with your hands directly under your shoulders and your knees under your hips. Keep your spine neutral, your abs engaged and your eyes on the floor.

Execution: From this position, extend one arm forward and the opposite leg backward at the same time, aiming for a stable line from your hand to your foot. Keep your pelvis and torso stable, avoiding rotation or leaning to the side.

Hold the end position briefly and return under control to the starting position. Alternate sides, keeping the same technical quality on every rep.

Technical goal: Put torso stability and pelvic control before reaching the maximum range of motion.$t$,
   $t$Arquear demasiado a zona lombar.
Rodar a bacia para o lado da perna elevada.
Elevar demasiado a perna.
Mexer-se depressa.
Perder a posição neutra da coluna.
Afundar os ombros.$t$,
   $t$Arching the lower back too much.
Rotating the pelvis towards the raised leg.
Raising the leg too high.
Moving too fast.
Losing the neutral position of the spine.
Letting the shoulders sink.$t$,
   $t$Respiração: Inspira na posição inicial e expira durante a extensão do braço e da perna. Mantém uma respiração controlada.$t$,
   $t$Breathing: Breathe in at the starting position and breathe out as you extend your arm and leg. Keep your breathing controlled.$t$),
  ('f3ae18df-9d1b-4945-aa70-5de6d6a069e1', $t$Bombeamento de tornozelos$t$, $t$Ankle pumps$t$,
   $t$POSIÇÃO INICIAL:

Sentado ou deitado, com as pernas estendidas ou ligeiramente fletidas.
Manter uma postura relaxada e estável.
Tornozelos em posição neutra.

EXECUÇÃO:

Levar as pontas dos pés em direção às canelas (flexão dorsal).
Manter brevemente a contração.
Estender os tornozelos, levando as pontas dos pés para a frente (flexão plantar).
Alternar os dois movimentos de forma fluida e controlada.$t$,
   $t$STARTING POSITION:

Sitting or lying down, with your legs straight or slightly bent.
Keep a relaxed, stable posture.
Ankles in a neutral position.

EXECUTION:

Pull your toes up towards your shins (dorsiflexion).
Hold the contraction briefly.
Extend your ankles, pointing your toes forward (plantar flexion).
Alternate both movements in a smooth, controlled way.$t$,
   $t$- Fazer o movimento demasiado depressa.

- Fazer o exercício com pouca amplitude articular.
- Criar tensão desnecessária nos dedos.
- Fazer movimentos bruscos ou forçados.
- Não controlar a fase de regresso.
- Compensar com movimentos do joelho ou da anca.$t$,
   $t$- Performing the movement too fast.

- Using a reduced range of motion.
- Creating unnecessary tension in the toes.
- Making jerky or forced movements.
- Not controlling the return phase.
- Compensating with knee or hip movements.$t$,
   $t$Porque é tão bom no pós-parto?

• Previne coágulos de sangue (trombose venosa profunda): Durante a gravidez e o pós-parto, o risco de formar coágulos sanguíneos aumenta devido às alterações hormonais e à menor mobilidade. Este movimento ativa a "bomba muscular" dos gémeos, empurrando o sangue de volta ao coração.
• Reduz a retenção de líquidos e o inchaço: É muito comum as mulheres terem os pés e os tornozelos inchados (edema) depois do parto, sobretudo se receberam líquidos intravenosos (soro) durante o trabalho de parto ou a cesariana. Este exercício ajuda a reabsorver esse líquido.
• Melhora a circulação geral: Ajuda a reativar o corpo de forma segura quando passas muito tempo sentada a amamentar ou a descansar na cama.$t$,
   $t$Why is it so good postpartum?

• Helps prevent blood clots (deep vein thrombosis): During pregnancy and the postpartum period, the risk of blood clots increases because of hormonal changes and reduced mobility. This movement activates the "muscle pump" of the calves, pushing blood back to the heart.
• Reduces fluid retention and swelling: It is very common for women to have swollen feet and ankles (oedema) after giving birth, especially if they received intravenous fluids during labour or a C-section. This exercise helps reabsorb that fluid.
• Improves general circulation: It helps reactivate the body safely when you spend a lot of time sitting to breastfeed or resting in bed.$t$),
  ('f52888fd-a592-49ec-b372-a5f0b955d4e4', $t$Agachamento búlgaro (banco)$t$, $t$Bulgarian split squat (bench)$t$,
   $t$Coloca um pé em cima de um banco ou de uma cadeira atrás de ti e avança a perna de apoio até encontrares uma posição estável. Mantém o tronco ligeiramente inclinado para a frente e o pé da frente completamente apoiado no chão. Desce de forma controlada, fletindo o joelho e a anca da perna da frente, mantendo o joelho alinhado com a direção do pé. Desce até uma profundidade confortável, sem perder o equilíbrio nem a estabilidade da bacia. Empurra o chão com a perna da frente para regressar à posição inicial, mantendo o controlo durante todo o movimento.$t$,
   $t$Place one foot on a bench or chair behind you and step your supporting leg forward until you find a stable position. Keep your torso leaning slightly forward and your front foot flat on the floor. Lower under control by bending the knee and hip of your front leg, keeping the knee in line with the direction of your foot. Go down to a comfortable depth without losing your balance or the stability of your pelvis. Push the floor with your front leg to return to the starting position, keeping control throughout the movement.$t$,
   $t$• Colocar o pé da frente demasiado perto do banco.
• Perder o equilíbrio por causa de uma posição instável.
• Deixar o joelho cair para dentro.
• Dar demasiado impulso com a perna de trás.
• Perder o controlo durante a descida.
• Usar uma carga superior à que permite manter uma boa técnica.
• Levantar o calcanhar do pé da frente.
• Rodar ou inclinar demasiado a bacia.$t$,
   $t$• Placing the front foot too close to the bench.
• Losing balance because of an unstable position.
• Letting the knee cave inward.
• Pushing too much with the back leg.
• Losing control on the way down.
• Using more weight than good technique allows.
• Lifting the heel of the front foot.
• Rotating or tilting the pelvis too much.$t$,
   $t$Respiração:
Inspirar durante a descida · Expirar ao subir$t$,
   $t$Breathing:
Breathe in on the way down · Breathe out on the way up$t$),
  ('acc9a48e-cf30-4ee1-9ef4-93e0a93d1e5a', $t$Caminhada$t$, $t$Walking$t$,
   null,
   null,
   null,
   null,
   null,
   null),
  ('d6c50822-80de-49e7-8000-5b1775d4d925', $t$Passadeira$t$, $t$Treadmill$t$,
   $t$Sobe para a passadeira com a máquina parada e coloca os pés nas laterais. Começa a uma velocidade baixa e aumenta progressivamente até chegares a um ritmo confortável. Mantém uma postura direita, o olhar em frente e o abdómen ligeiramente ativo. Dá passadas naturais, apoiando o pé de forma controlada. Mantém um ritmo constante e ajusta a velocidade ou a inclinação de acordo com o objetivo do treino. Evita segurar-te às barras, a não ser que seja necessário por segurança.$t$,
   $t$Step onto the treadmill with the machine stopped and place your feet on the side rails. Start at a low speed and increase gradually until you reach a comfortable pace. Keep an upright posture, your eyes forward and your abs slightly engaged. Take natural strides, landing your foot under control. Keep a steady pace and adjust the speed or incline to your training goal. Avoid holding the handrails unless you need to for safety.$t$,
   $t$Segurar-se continuamente às barras.
Caminhar demasiado depressa para o nível do utilizador.
Inclinar demasiado o tronco para a frente.
Olhar constantemente para baixo.
Dar passadas demasiado longas.
Não adaptar a velocidade à capacidade do utilizador.
Começar logo a uma intensidade elevada.$t$,
   $t$Holding the handrails all the time.
Walking too fast for the user's level.
Leaning the torso too far forward.
Constantly looking down.
Taking strides that are too long.
Not adapting the speed to the user's ability.
Starting straight away at a high intensity.$t$,
   $t$Respiração:
Inspira de forma controlada pelo nariz e expira pela boca, mantendo um ritmo respiratório regular. Com maior intensidade, deixa a respiração aumentar de forma natural, sem a suster.
Objetivo:
Melhoria da resistência cardiovascular, aumento do gasto energético e desenvolvimento da capacidade aeróbica.
Dicas do treinador:

Postura alta, olhar em frente, braços livres e passada natural. Mantém um ritmo que consigas controlar e respira de forma constante.$t$,
   $t$Breathing:
Breathe in under control through your nose and out through your mouth, keeping a regular breathing rhythm. At higher intensity, let your breathing increase naturally without holding it.
Goal:
Improved cardiovascular endurance, higher energy expenditure and better aerobic capacity.
Coach's cues:

Stand tall, eyes forward, arms free and a natural stride. Keep a pace you can control and breathe steadily.$t$),
  ('bc6d27dd-ce15-4360-a0ad-c6f06f882a3a', $t$Círculos de tornozelos$t$, $t$Ankle circles$t$,
   $t$POSIÇÃO INICIAL:

- Sentado num banco ou numa cadeira.
- Costas direitas e postura estável.
- Perna relaxada, com o pé livre e sem contacto com o chão.

EXECUÇÃO:

- Elevar ligeiramente o pé.
- Fazer círculos amplos com o tornozelo no sentido dos ponteiros do relógio.
- Manter o movimento lento, fluido e controlado.
- Mudar para o sentido contrário ao dos ponteiros do relógio.
- Completar as repetições mantendo o joelho e a anca estáveis.$t$,
   $t$STARTING POSITION:

- Sitting on a bench or chair.
- Back straight and stable posture.
- Leg relaxed, with your foot free and off the floor.

EXECUTION:

- Lift your foot slightly.
- Make wide circles with your ankle clockwise.
- Keep the movement slow, smooth and controlled.
- Switch to anticlockwise.
- Complete the reps while keeping your knee and hip stable.$t$,
   $t$- Fazer círculos demasiado rápidos.
- Fazer movimentos demasiado pequenos.
- Mexer a perna toda em vez de isolar o tornozelo.
- Criar tensão desnecessária nos dedos.
- Forçar a amplitude articular.
- Perder o controlo nas mudanças de direção.
- Compensar com movimentos da anca ou do joelho.$t$,
   $t$- Making the circles too fast.
- Making movements that are too small.
- Moving the whole leg instead of isolating the ankle.
- Creating unnecessary tension in the toes.
- Forcing the range of motion.
- Losing control when changing direction.
- Compensating with hip or knee movements.$t$,
   $t$OBJETIVO: Melhorar a mobilidade multidirecional do tornozelo, favorecer o controlo neuromuscular e otimizar a amplitude de movimento articular.$t$,
   $t$GOAL: Improve multidirectional ankle mobility, support neuromuscular control and optimise joint range of motion.$t$),
  ('f652dec7-ff7d-4081-93aa-014b879cbce9', $t$Crossover na polia alta (peitoral)$t$, $t$High cable crossover (chest)$t$,
   $t$Coloca as polias na posição alta. Segura uma pega em cada mão, dá um passo em frente para criar tensão e inclina ligeiramente o tronco para a frente. Leva as mãos para baixo e para o centro, cruzando-as à frente da anca, e volta de forma controlada.$t$,
   $t$Set the pulleys to the high position. Hold a handle in each hand, step forward to create tension and lean your torso slightly forward. Bring your hands down and towards the centre, crossing them in front of your hips, then return under control.$t$,
   $t$Usar só os braços em vez de iniciar o movimento com o peito. Balançar o corpo para ganhar impulso. Abrir demasiado os braços no regresso e perder tensão.$t$,
   $t$Using only the arms instead of starting the movement with the chest. Swinging the body to gain momentum. Opening the arms too far on the way back and losing tension.$t$,
   $t$Mantém uma ligeira flexão fixa dos cotovelos durante todo o exercício. Concentra-te em apertar o peito no final do percurso.$t$,
   $t$Keep a slight, fixed bend in your elbows throughout the exercise. Focus on squeezing your chest at the end of the movement.$t$),
  ('966b6fb7-d96c-45a2-88c8-a28474557a44', $t$Crossover na polia baixa (peitoral)$t$, $t$Low cable crossover (chest)$t$,
   $t$Coloca as polias na posição baixa e segura uma pega em cada mão. Adota uma posição estável, com um pé ligeiramente à frente e o tronco direito. Inicia o movimento com os braços ligeiramente abertos e os cotovelos suavemente fletidos. Eleva os braços num arco controlado para a frente e para cima, aproximando as mãos à frente do peito. Contrai o peitoral na posição final sem perder a estabilidade dos ombros. Regressa lentamente à posição inicial, mantendo a tensão muscular durante todo o percurso.$t$,
   $t$Set the pulleys to the low position and hold a handle in each hand. Take a stable stance, with one foot slightly forward and your torso upright. Start with your arms slightly open and your elbows softly bent. Raise your arms in a controlled arc forward and upward, bringing your hands together in front of your chest. Contract your chest at the end position without losing shoulder stability. Return slowly to the starting position, keeping muscle tension throughout the whole range.$t$,
   $t$Usar demasiado peso e perder o controlo do movimento.
Fletir e estender os cotovelos durante o percurso.
Elevar os ombros em direção às orelhas.
Fazer o movimento com impulso.
Arquear demasiado a zona lombar.
Encurtar o percurso e não fazer uma contração completa do peitoral.$t$,
   $t$Using too much weight and losing control of the movement.
Bending and straightening the elbows during the movement.
Raising the shoulders towards the ears.
Using momentum.
Arching the lower back too much.
Shortening the range and not fully contracting the chest.$t$,
   $t$Respiração:
Inspira durante a descida controlada dos braços e expira ao elevá-los e aproximar as mãos à frente do peito. Mantém o abdómen ativo e evita suster a respiração durante o movimento.$t$,
   $t$Breathing:
Breathe in as you lower your arms under control and breathe out as you raise them and bring your hands together in front of your chest. Keep your abs engaged and avoid holding your breath during the movement.$t$),
  ('a8e3926e-ead9-451a-928d-afed3ab5196b', $t$Aberturas invertidas na máquina$t$, $t$Reverse fly machine$t$,
   $t$Senta-te de frente para o encosto da máquina e ajusta o assento para que as pegas fiquem aproximadamente à altura dos ombros. Segura as pegas com os braços estendidos e mantém o peito apoiado e a coluna em posição neutra. Inicia o movimento levando os braços para trás e para os lados, usando principalmente a musculatura posterior dos ombros e a parte superior das costas. Mantém uma ligeira flexão dos cotovelos e evita encolher os ombros. Leva os braços até uma posição confortável em que consigas contrair o deltoide posterior sem perder a postura. Regressa lentamente à posição inicial, mantendo o controlo e a tensão durante todo o percurso.$t$,
   $t$Sit facing the machine's pad and adjust the seat so the handles are roughly at shoulder height. Hold the handles with your arms extended and keep your chest supported and your spine neutral. Start the movement by bringing your arms back and out to the sides, using mainly the rear shoulder muscles and the upper back. Keep a slight bend in your elbows and avoid shrugging your shoulders. Move your arms to a comfortable position where you can contract the rear delts without losing your posture. Return slowly to the starting position, keeping control and tension throughout the whole range.$t$,
   $t$• Usar demasiado peso.
• Encolher os ombros durante o movimento.
• Fletir demasiado os cotovelos.
• Usar o impulso do tronco.
• Fazer o movimento demasiado depressa.
• Levar as mãos demasiado para trás, forçando o ombro.
• Não controlar a fase de regresso.
• Transformar o exercício num movimento sobretudo de trapézios.$t$,
   $t$• Using too much weight.
• Shrugging the shoulders during the movement.
• Bending the elbows too much.
• Using momentum from the torso.
• Performing the movement too fast.
• Taking the hands too far back and straining the shoulder.
• Not controlling the return phase.
• Turning the exercise into a mainly trapezius movement.$t$,
   $t$Respiração:
Inspirar ao regressar à posição inicial · Expirar ao abrir os braços$t$,
   $t$Breathing:
Breathe in as you return to the starting position · Breathe out as you open your arms$t$),
  ('7efe6dee-09bb-4e32-af6a-712249ff50c5', $t$Aberturas para peito na máquina$t$, $t$Machine chest fly$t$,
   $t$Posição inicial: Senta-te na máquina com as costas completamente apoiadas no encosto. Ajusta o assento para que os braços fiquem aproximadamente à altura do peito. Segura as pegas com os cotovelos ligeiramente fletidos.

Execução: A partir de uma posição aberta e controlada, aproxima os braços do centro do corpo através de uma adução horizontal dos ombros. Mantém as costas e a cabeça apoiadas no encosto e evita usar impulso.

Quando as mãos ou os antebraços se aproximarem à frente do peito, faz uma contração voluntária da musculatura peitoral durante um instante.

Regressa lentamente à posição inicial, deixando o peito alongar de forma controlada sem perder a posição dos ombros.$t$,
   $t$Starting position: Sit in the machine with your back fully against the pad. Adjust the seat so your arms are roughly at chest height. Hold the handles with your elbows slightly bent.

Execution: From an open, controlled position, bring your arms towards the centre of your body through horizontal adduction of the shoulders. Keep your back and head against the pad and avoid using momentum.

When your hands or forearms come close together in front of your chest, squeeze your chest muscles deliberately for a moment.

Return slowly to the starting position, letting your chest stretch under control without losing your shoulder position.$t$,
   $t$Usar demasiado peso.
Afastar demasiado os ombros do encosto.
Estender completamente os cotovelos.
Fazer o movimento com impulso.
Deixar cair os braços durante a abertura.
Elevar os ombros em direção às orelhas.$t$,
   $t$Using too much weight.
Moving the shoulders too far away from the pad.
Fully straightening the elbows.
Using momentum.
Letting the arms drop as they open.
Raising the shoulders towards the ears.$t$,
   $t$Respiração: Expira ao juntar os braços e inspira durante a abertura.$t$,
   $t$Breathing: Breathe out as you bring your arms together and breathe in as you open them.$t$),
  ('6baaacd6-6c37-4be2-a810-cc5f5812029e', $t$Aberturas retas na cadeira com halteres$t$, $t$Seated straight-arm dumbbell fly (chair)$t$,
   $t$Senta-te numa cadeira com as costas direitas e os pés bem apoiados no chão. Segura um halter em cada mão e coloca os braços estendidos à frente do peito, com as palmas viradas uma para a outra. Abre os braços lentamente para os lados, mantendo uma ligeira flexão dos cotovelos, até sentires uma contração controlada no peito. Volta a juntar as mãos à frente do peito sem bater com os halteres. Mantém o tronco estável durante todo o movimento.$t$,
   $t$Sit on a chair with your back straight and your feet flat on the floor. Hold a dumbbell in each hand and extend your arms in front of your chest, with your palms facing each other. Open your arms slowly out to the sides, keeping a slight bend in your elbows, until you feel a controlled contraction in your chest. Bring your hands back together in front of your chest without banging the dumbbells. Keep your torso stable throughout the movement.$t$,
   $t$Usar demasiado peso. Fletir ou estender demasiado os cotovelos. Fazer o movimento demasiado depressa. Balançar o tronco para ajudar. Baixar demasiado os braços e perder o controlo. Elevar os ombros em direção às orelhas. Juntar os halteres de forma brusca no final do movimento.$t$,
   $t$Using too much weight. Bending or straightening the elbows too much. Performing the movement too fast. Swinging the torso to help. Lowering the arms too far and losing control. Raising the shoulders towards the ears. Bringing the dumbbells together abruptly at the end of the movement.$t$,
   $t$Respiração: Inspira enquanto abres os braços para os lados. Expira lentamente enquanto voltas a juntar as mãos à frente do peito. Mantém uma respiração fluida e controlada durante todo o exercício.$t$,
   $t$Breathing: Breathe in as you open your arms out to the sides. Breathe out slowly as you bring your hands back together in front of your chest. Keep your breathing smooth and controlled throughout the exercise.$t$),
  ('875132cc-b43f-4b4c-a459-81df3845037f', $t$Curl de antebraço com barra atrás das costas$t$, $t$Behind-the-back barbell wrist curl$t$,
   $t$Posição inicial: Coloca-te de pé com o tronco direito. Segura uma barra atrás das costas com as palmas das mãos viradas para trás. Mantém os braços estendidos e os cotovelos junto ao corpo.

Execução: Flete os pulsos lentamente, elevando a barra com a contração dos músculos do antebraço. Mantém os braços e os cotovelos imóveis durante todo o movimento.

Descida: Baixa a barra de forma lenta e controlada até voltares à posição inicial, permitindo um alongamento controlado do antebraço.

Técnica: Evita usar impulso, mexer os cotovelos ou fazer movimentos bruscos. Usa uma carga que te permita manter uma execução rigorosa durante toda a série.$t$,
   $t$Starting position: Stand with your torso upright. Hold a barbell behind your back with your palms facing backward. Keep your arms straight and your elbows close to your body.

Execution: Curl your wrists slowly, raising the bar by contracting your forearm muscles. Keep your arms and elbows still throughout the movement.

Lowering: Lower the bar slowly and under control until you return to the starting position, allowing a controlled stretch of the forearms.

Technique: Avoid using momentum, moving your elbows or making jerky movements. Use a weight that lets you keep strict form for the whole set.$t$,
   $t$Usar uma carga excessiva que impeça fazer o movimento com controlo.
Fletir ou mexer os cotovelos durante a execução.
Usar o impulso do tronco para levantar a barra.
Fazer movimentos rápidos ou bruscos.
Não fazer uma amplitude de movimento adequada.
Deixar cair a barra depressa durante a fase excêntrica.
Colocar os pulsos numa posição desconfortável ou forçada.
Não manter uma postura estável durante todo o exercício.
Procurar a falha muscular sacrificando a técnica.$t$,
   $t$Using so much weight that you can't control the movement.
Bending or moving the elbows during the exercise.
Using momentum from the torso to lift the bar.
Making fast or jerky movements.
Not using a proper range of motion.
Letting the bar drop quickly during the eccentric phase.
Placing the wrists in an uncomfortable or forced position.
Not keeping a stable posture throughout the exercise.
Chasing muscular failure at the expense of technique.$t$,
   $t$Respiração:
Expira durante a flexão dos pulsos e inspira durante a descida.$t$,
   $t$Breathing:
Breathe out as you curl your wrists and breathe in as you lower.$t$),
  ('9001c18e-e940-4b02-aeda-d41c423cbd9a', $t$Curl de bíceps$t$, $t$Biceps curl$t$,
   $t$Posição inicial: De pé, com os pés afastados aproximadamente à largura das ancas. Mantém o tronco direito, as omoplatas estáveis e os braços estendidos junto ao corpo. Segura os halteres com pega supinada (palmas para a frente).

Execução: Flete os cotovelos de forma controlada, levando os halteres em direção aos ombros. Mantém os cotovelos junto ao tronco e evita balançar o corpo. Faz uma contração máxima do bíceps na parte de cima.

Descida: Baixa os halteres lentamente até uma extensão quase completa do cotovelo, mantendo a tensão muscular.

Pontos técnicos: Mantém os pulsos neutros, evita adiantar os ombros e não uses impulso da anca ou das costas. Dá prioridade ao controlo do movimento e a uma amplitude de movimento consistente.$t$,
   $t$Starting position: Stand with your feet about hip-width apart. Keep your torso upright, your shoulder blades stable and your arms extended by your sides. Hold the dumbbells with an underhand grip (palms facing forward).

Execution: Bend your elbows under control, bringing the dumbbells towards your shoulders. Keep your elbows close to your torso and avoid swinging your body. Squeeze your biceps as hard as you can at the top.

Lowering: Lower the dumbbells slowly until your elbows are almost fully straight, keeping muscle tension.

Technical keys: Keep your wrists neutral, avoid pushing your shoulders forward and don't use momentum from your hips or back. Put control of the movement and a consistent range of motion first.$t$,
   $t$Erros frequentes: Balançar o tronco, adiantar os cotovelos, fletir os pulsos e reduzir demasiado a amplitude de movimento.$t$,
   $t$Common mistakes: Swinging the torso, moving the elbows forward, bending the wrists and shortening the range of motion too much.$t$,
   $t$Respiração:
Inspira durante a descida e expira enquanto elevas os halteres.$t$,
   $t$Breathing:
Breathe in on the way down and breathe out as you raise the dumbbells.$t$),
  ('dfb3acdb-5f0d-4358-af1a-822a937d26f1', $t$Curl de bíceps com pega invertida$t$, $t$Reverse-grip biceps curl$t$,
   $t$De pé, segura os halteres com as palmas viradas para baixo (pega pronada). Mantém os cotovelos junto ao corpo e flete os braços, levando os halteres em direção aos ombros, sem mexer os ombros nem as costas.$t$,
   $t$Standing, hold the dumbbells with your palms facing down (overhand grip). Keep your elbows close to your body and bend your arms, bringing the dumbbells towards your shoulders, without moving your shoulders or back.$t$,
   $t$Balançar o corpo para ajudar o movimento. Afastar os cotovelos do tronco. Usar demasiado peso e perder o controlo na descida.$t$,
   $t$Swinging the body to help the movement. Moving the elbows away from the torso. Using too much weight and losing control on the way down.$t$,
   $t$Controla sobretudo a fase excêntrica (descida), já que este exercício também trabalha muito o antebraço. Usa um peso moderado.$t$,
   $t$Focus on controlling the eccentric phase (lowering), as this exercise also works the forearms a lot. Use a moderate weight.$t$),
  ('8c5f09c7-de66-4d89-9a0a-d7fa9e28c650', $t$Curl de bíceps com barra Z$t$, $t$EZ-bar biceps curl$t$,
   $t$Coloca-te de pé com os pés à largura das ancas, o tronco direito e o abdómen ativo. Segura a barra Z com pega supinada, usando a inclinação mais confortável para os pulsos.

Mantém os cotovelos junto ao corpo e os ombros estáveis. A partir de uma posição de braços estendidos de forma controlada, flete os cotovelos e eleva a barra em direção à parte superior do tronco.

Evita usar impulso das costas ou levar os cotovelos para a frente. Na posição superior, faz uma contração voluntária do bíceps sem perder a posição dos ombros. Desce a barra lentamente e de forma controlada até voltares a uma extensão confortável dos cotovelos, mantendo a tensão muscular durante todo o percurso.$t$,
   $t$Stand with your feet hip-width apart, your torso upright and your abs engaged. Hold the EZ bar with an underhand grip, using the angle that feels most comfortable for your wrists.

Keep your elbows close to your body and your shoulders stable. From a controlled straight-arm position, bend your elbows and raise the bar towards your upper torso.

Avoid using momentum from your back or moving your elbows forward. At the top, squeeze your biceps deliberately without losing your shoulder position. Lower the bar slowly and under control until you reach a comfortable elbow extension again, keeping muscle tension throughout the whole range.$t$,
   $t$Balançar o tronco para mover mais peso.
Adiantar demasiado os cotovelos.
Usar uma carga que comprometa a técnica.
Dobrar demasiado os pulsos.
Encurtar a amplitude de movimento.
Fazer a fase excêntrica demasiado depressa.$t$,
   $t$Swinging the torso to move more weight.
Moving the elbows too far forward.
Using a weight that compromises technique.
Bending the wrists too much.
Shortening the range of motion.
Performing the eccentric phase too fast.$t$,
   $t$Respiração: Expira ao subir a barra e inspira durante a descida.$t$,
   $t$Breathing: Breathe out as you raise the bar and breathe in as you lower it.$t$),
  ('3b002d37-879c-4306-a21d-fccc79b83858', $t$Curl de bíceps com barra Z no banco Scott$t$, $t$EZ-bar preacher curl$t$,
   $t$Senta-te ou coloca-te de frente para o banco Scott e apoia bem a parte de trás dos braços na almofada. Segura a barra W com pega supinada, mantendo as mãos aproximadamente à largura dos ombros. Começa com os cotovelos estendidos, mas sem os bloquear completamente. Flete os cotovelos de forma controlada, levando a barra em direção aos ombros e mantendo os braços em contacto com o apoio. Contrai os bíceps na parte de cima do movimento e faz uma breve pausa. Desce a barra lentamente até voltares à posição inicial, mantendo a tensão nos bíceps durante todo o percurso.$t$,
   $t$Sit or stand facing the preacher bench and rest the back of your arms firmly on the pad. Hold the W bar with an underhand grip, keeping your hands about shoulder-width apart. Start with your elbows straight but not fully locked. Bend your elbows under control, bringing the bar towards your shoulders and keeping your arms in contact with the pad. Squeeze your biceps at the top of the movement and pause briefly. Lower the bar slowly until you return to the starting position, keeping tension on your biceps throughout the whole range.$t$,
   $t$• Usar demasiado peso.
• Levantar os braços do apoio.
• Afastar os cotovelos do banco.
• Fazer o movimento com impulso.
• Baixar a barra demasiado depressa.
• Bloquear completamente os cotovelos na posição inferior.
• Encurtar o percurso para poder usar mais carga.
• Fletir demasiado os pulsos durante o exercício.$t$,
   $t$• Using too much weight.
• Lifting the arms off the pad.
• Moving the elbows away from the bench.
• Using momentum.
• Lowering the bar too fast.
• Fully locking the elbows at the bottom.
• Shortening the range to use more weight.
• Bending the wrists too much during the exercise.$t$,
   $t$Respiração:
Inspirar ao baixar a barra · Expirar ao fletir os cotovelos$t$,
   $t$Breathing:
Breathe in as you lower the bar · Breathe out as you bend your elbows$t$),
  ('abc81ccd-d5d6-479f-a2c2-5c4f2c92b4b0', $t$Curl de bíceps concentrado com halter$t$, $t$Dumbbell concentration curl$t$,
   $t$Senta-te com as pernas afastadas e apoia o braço de trabalho contra a parte interior da coxa, mantendo o cotovelo estável. Segura o halter com a palma virada para cima.

A partir de uma posição de cotovelo estendido de forma confortável, flete o cotovelo, levando o halter em direção ao ombro. Mantém o braço apoiado e evita mexer o ombro ou usar impulso.

Contrai o bíceps na parte de cima e desce o halter lentamente até voltares à posição inicial, mantendo a tensão durante todo o percurso.$t$,
   $t$Sit with your legs apart and rest your working arm against the inside of your thigh, keeping your elbow stable. Hold the dumbbell with your palm facing up.

From a comfortable straight-arm position, bend your elbow, bringing the dumbbell towards your shoulder. Keep your arm supported and avoid moving your shoulder or using momentum.

Squeeze your biceps at the top and lower the dumbbell slowly until you return to the starting position, keeping tension throughout the whole range.$t$,
   $t$Afastar o cotovelo da coxa durante a execução.
Balançar o tronco para ganhar impulso.
Fletir demasiado o pulso.
Usar uma carga que impeça controlar a descida.
Encurtar o percurso.
Deixar cair o halter depressa na fase excêntrica.
Elevar o ombro para completar a repetição.$t$,
   $t$Moving the elbow away from the thigh during the exercise.
Swinging the torso to gain momentum.
Bending the wrist too much.
Using so much weight that you can't control the way down.
Shortening the range.
Letting the dumbbell drop quickly in the eccentric phase.
Raising the shoulder to finish the rep.$t$,
   $t$Respiração:
Inspirar: durante a descida do halter.
Expirar: durante a flexão do cotovelo e a subida do halter.$t$,
   $t$Breathing:
Breathe in: as you lower the dumbbell.
Breathe out: as you bend the elbow and raise the dumbbell.$t$),
  ('ef56a0d0-dac0-4eba-b2f7-78d109eff585', $t$Curl de bíceps no banco inclinado$t$, $t$Incline bench biceps curl$t$,
   $t$Ajusta o banco com uma inclinação aproximada de 45–60° e senta-te com as costas completamente apoiadas no encosto. Segura um halter em cada mão com as palmas viradas para a frente e deixa os braços estendidos ao lado do corpo. Mantém os ombros estáveis e os cotovelos a apontar para o chão. Flete um cotovelo para elevar o halter em direção ao ombro, mantendo o braço numa posição estável e evitando levar o ombro para a frente. Contrai o bíceps na parte de cima e desce lentamente o halter até voltares à posição inicial. Alterna os braços, mantendo o controlo durante todo o movimento.$t$,
   $t$Set the bench to an incline of about 45–60° and sit with your back fully against the pad. Hold a dumbbell in each hand with your palms facing forward and let your arms hang straight at your sides. Keep your shoulders stable and your elbows pointing towards the floor. Bend one elbow to raise the dumbbell towards your shoulder, keeping your arm in a stable position and avoiding moving your shoulder forward. Squeeze your biceps at the top and slowly lower the dumbbell until you return to the starting position. Alternate arms, keeping control throughout the movement.$t$,
   $t$• Afastar as costas do banco.
• Levar o ombro para a frente ao subir o halter.
• Balançar o braço para ganhar impulso.
• Usar demasiado peso.
• Mexer o cotovelo durante a execução.
• Fazer a fase excêntrica demasiado depressa.
• Estender completamente o cotovelo de forma brusca.
• Perder a posição dos pulsos.$t$,
   $t$• Lifting the back off the bench.
• Moving the shoulder forward as the dumbbell goes up.
• Swinging the arm to gain momentum.
• Using too much weight.
• Moving the elbow during the exercise.
• Performing the eccentric phase too fast.
• Fully straightening the elbow abruptly.
• Losing the wrist position.$t$,
   $t$Respiração:
Inspirar ao baixar o halter · Expirar ao fazer o curl$t$,
   $t$Breathing:
Breathe in as you lower the dumbbell · Breathe out as you curl$t$),
  ('2a54a5c3-ec4b-4de0-a49d-d5cc679e2341', $t$Curl de bíceps no banco Scott$t$, $t$Preacher curl$t$,
   $t$Posição inicial: Senta-te no banco Scott e apoia completamente a parte de trás dos braços na almofada. Segura a barra EZ com pega supinada, aproximadamente à largura dos ombros. Mantém o peito estável e os ombros relaxados.
Execução: A partir de uma posição de cotovelos estendidos, mas sem os bloquear, flete os cotovelos, levando a barra em direção aos ombros. Mantém sempre os braços apoiados e evita levantar os ombros ou descolar os braços do banco.
Fase excêntrica: Desce a barra de forma controlada até recuperares quase por completo a extensão do cotovelo.$t$,
   $t$Starting position: Sit on the preacher bench and rest the back of your arms fully on the pad. Hold the EZ bar with an underhand grip, about shoulder-width apart. Keep your chest stable and your shoulders relaxed.
Execution: With your elbows straight but not locked, bend your elbows to bring the bar towards your shoulders. Keep your arms supported at all times and avoid raising your shoulders or lifting your arms off the bench.
Eccentric phase: Lower the bar under control until your elbows are almost fully straight.$t$,
   $t$Descolar os braços do banco.
Balançar o tronco para ganhar impulso.
Usar uma carga excessiva.
Fletir ou estender demasiado os pulsos.
Soltar a barra depressa durante a fase negativa.
Bloquear os cotovelos de forma agressiva no final do percurso.$t$,
   $t$Lifting the arms off the bench.
Swinging the torso to gain momentum.
Using too much weight.
Bending or extending the wrists too much.
Dropping the bar quickly during the negative phase.
Locking the elbows aggressively at the end of the range.$t$,
   $t$Respiração: Expira durante a subida e inspira durante a descida.
Objetivo: Maximizar a tensão nos flexores do cotovelo, especialmente o bíceps braquial, através de uma execução rigorosa e controlada.$t$,
   $t$Breathing: Breathe out on the way up and breathe in on the way down.
Goal: Maximise tension on the elbow flexors, especially the biceps brachii, through strict, controlled form.$t$),
  ('39beca67-1512-43cd-a15a-2837ebeef2e0', $t$Curl de bíceps na polia baixa com os braços atrás do tronco$t$, $t$Low cable curl with arms behind the torso$t$,
   null,
   null,
   null,
   null,
   null,
   null),
  ('1f825efe-18e5-4cab-89f4-a1f4110997e6', $t$Curl de dedos com halter$t$, $t$Dumbbell finger curl$t$,
   null,
   null,
   null,
   null,
   null,
   null),
  ('a193519f-23c6-4bb7-8a1b-ce07c047625d', $t$Flexão de pernas sentado$t$, $t$Seated leg curl$t$,
   $t$1. Ajuste da máquina: Regula o encosto para que o eixo de rotação da máquina fique exatamente alinhado com o eixo articular dos teus joelhos. Ajusta a almofada inferior logo acima dos calcanhares (tendão de Aquiles) e fixa a almofada superior com firmeza sobre as coxas para bloquear qualquer movimento da anca.
2. Posição inicial: Apoia bem as costas todas e a bacia contra o encosto. Mantém os tornozelos em dorsiflexão (pontas dos pés a apontar para as canelas) durante todo o percurso e segura as pegas laterais para estabilizar o tronco.
3. Fase concêntrica: Flete os joelhos de forma explosiva mas controlada, levando os calcanhares em direção aos glúteos até à tua máxima amplitude ativa. Faz uma pausa isométrica de 1 segundo no ponto de contração máxima.
4. Fase excêntrica: Regressa à posição inicial de forma lenta e controlada (2 a 3 segundos), resistindo à carga até uma extensão quase completa do joelho, sem que as placas de peso cheguem a bater.$t$,
   $t$1. Machine setup: Adjust the back pad so the machine's axis of rotation lines up exactly with your knee joints. Set the lower pad just above your heels (Achilles tendon) and secure the upper pad firmly over your thighs to block any hip movement.
2. Starting position: Press your whole back and pelvis firmly against the back pad. Keep your ankles in dorsiflexion (toes pointing towards your shins) throughout the whole range and hold the side handles to stabilise your torso.
3. Concentric phase: Bend your knees explosively but under control, bringing your heels towards your glutes until you reach your maximum active range. Pause isometrically for 1 second at the point of maximum contraction.
4. Eccentric phase: Return to the starting position slowly and under control (2 to 3 seconds), resisting the load until your knees are almost fully straight, without letting the weight plates touch.$t$,
   $t$• Desalinhamento do eixo: Deixar os joelhos muito à frente ou atrás do eixo da máquina, o que provoca forças de corte na articulação e perda de tensão mecânica.
• Descolar a anca ou arredondar a lombar: Levantar os glúteos do assento ou inclinar demasiado o tronco para a frente ao ficar cansado, para compensar a falta de força.
• Flexão plantar (pontas esticadas): Apontar os dedos dos pés para a frente; isto inibe parcialmente os isquiotibiais e transfere demasiada carga para os gémeos (gastrocnémio), provocando cãibras.
• Inércia no regresso: Deixar cair o peso na descida, perdendo o estímulo hipertrófico da fase excêntrica.$t$,
   $t$• Axis misalignment: Leaving the knees too far in front of or behind the machine's axis, which creates shear force on the joint and a loss of mechanical tension.
• Lifting the hips or rounding the lower back: Raising the glutes off the seat or leaning the torso too far forward when tired to make up for a lack of strength.
• Plantar flexion (pointed toes): Pointing the toes forward; this partly inhibits the hamstrings and shifts too much load to the calves (gastrocnemius), causing cramps.
• Momentum on the return: Letting the weight drop on the way down, losing the hypertrophy stimulus of the eccentric phase.$t$,
   $t$• Fixação da bacia: Em vez de puxares as pegas para cima, empurra-te para baixo e para trás contra o assento, para manter a bacia neutra e fixa.
• Ligação mente-músculo: Imagina que queres "arrastar" os calcanhares por baixo do assento enquanto manténs as pontas dos pés ativas na tua direção.
• Controlo do tempo: Dá prioridade ao controlo nos últimos graus de extensão (onde os isquiotibiais trabalham em alongamento máximo sob carga), que é onde se cria o maior estímulo de hipertrofia neste exercício.$t$,
   $t$• Pelvic anchoring: Instead of pulling up on the handles, push yourself down and back into the seat to keep your pelvis neutral and fixed.
• Mind-muscle connection: Imagine you want to "drag" your heels under the seat while keeping your toes actively pulled towards you.
• Tempo control: Put control first in the last degrees of extension (where the hamstrings work at maximum stretch under load), as this is where this exercise creates the greatest hypertrophy stimulus.$t$),
  ('294482af-e5ca-4ffd-beb6-4b49e127467a', $t$Flexão de pernas deitado$t$, $t$Lying leg curl$t$,
   $t$Deita-te de barriga para baixo na máquina com os rolos apoiados logo acima dos calcanhares. Flete os joelhos, levando os calcanhares em direção aos glúteos, e baixa de forma controlada sem chegar a estender totalmente nem deixar cair o peso.$t$,
   $t$Lie face down on the machine with the rollers just above your heels. Bend your knees, bringing your heels towards your glutes, and lower under control without fully straightening your legs or letting the weight drop.$t$,
   $t$Levantar a anca da almofada durante o movimento. Fazer o percurso muito depressa. Não completar a amplitude de movimento.$t$,
   $t$Lifting the hips off the pad during the movement. Performing the movement very fast. Not completing the range of motion.$t$,
   $t$Aperta bem os isquiotibiais em cima e controla a descida: essa fase excêntrica é fundamental para o crescimento muscular.$t$,
   $t$Squeeze your hamstrings hard at the top and control the way down: that eccentric phase is key for muscle growth.$t$),
  ('bdbd3899-fda6-434a-aa5e-8788f04355ea', $t$Curl martelo com halteres$t$, $t$Dumbbell hammer curl$t$,
   $t$Coloca-te de pé com os pés aproximadamente à largura dos ombros e segura um halter em cada mão com pega neutra, mantendo as palmas viradas uma para a outra. Mantém os braços junto ao corpo, o peito elevado e a coluna em posição neutra. Flete os cotovelos para elevar os halteres em direção aos ombros, sem alterar a posição dos braços nem usar impulso. Mantém os pulsos neutros durante todo o movimento. Contrai os bíceps e o braquial na parte de cima e, a seguir, desce os halteres lentamente até à posição inicial.$t$,
   $t$Stand with your feet about shoulder-width apart and hold a dumbbell in each hand with a neutral grip, keeping your palms facing each other. Keep your arms by your sides, your chest up and your spine neutral. Bend your elbows to raise the dumbbells towards your shoulders, without changing the position of your upper arms or using momentum. Keep your wrists neutral throughout the movement. Squeeze your biceps and brachialis at the top, then lower the dumbbells slowly to the starting position.$t$,
   $t$• Balançar o corpo para levantar o peso.
• Afastar os cotovelos do tronco.
• Fletir ou estender demasiado os pulsos.
• Usar demasiado peso.
• Fazer as repetições demasiado depressa.
• Não controlar a fase de descida.
• Elevar os ombros durante o movimento.$t$,
   $t$• Swinging the body to lift the weight.
• Moving the elbows away from the torso.
• Bending or extending the wrists too much.
• Using too much weight.
• Performing the reps too fast.
• Not controlling the lowering phase.
• Raising the shoulders during the movement.$t$,
   $t$Respiração:
Inspirar ao baixar os halteres · Expirar ao subi-los$t$,
   $t$Breathing:
Breathe in as you lower the dumbbells · Breathe out as you raise them$t$),
  ('e268d81b-c225-4d40-98d0-f213dd6f9d04', $t$Dead Bug$t$, $t$Dead Bug$t$,
   $t$Deita-te de barriga para cima com os braços estendidos em direção ao teto e as ancas e os joelhos fletidos a 90°. Ativa o abdómen e mantém a zona lombar em contacto com o chão. A partir desta posição, estende lentamente uma perna para a frente enquanto levas o braço contrário para trás, sem deixar que a zona lombar se descole do chão. Regressa de forma controlada à posição inicial e troca para o lado contrário. Dá prioridade ao controlo do movimento e à estabilidade do tronco, e não à velocidade.$t$,
   $t$Lie on your back with your arms extended towards the ceiling and your hips and knees bent at 90°. Engage your abs and keep your lower back in contact with the floor. From this position, slowly extend one leg forward while moving the opposite arm back, without letting your lower back come off the floor. Return under control to the starting position and switch to the other side. Put control of the movement and torso stability before speed.$t$,
   $t$Erros comuns: Arquear a zona lombar e afastá-la do chão.
Estender demasiado as pernas perdendo o controlo abdominal.
Fazer o movimento demasiado depressa.
Suster a respiração.
Mexer os braços e as pernas sem manter o tronco estável.
Elevar demasiado a cabeça ou os ombros.$t$,
   $t$Common mistakes: Arching the lower back and lifting it off the floor.
Extending the legs too far and losing abdominal control.
Performing the movement too fast.
Holding your breath.
Moving the arms and legs without keeping the torso stable.
Lifting the head or shoulders too much.$t$,
   $t$Respiração: Inspira ao estender · Expira ao regressar$t$,
   $t$Breathing: Breathe in as you extend · Breathe out as you return$t$),
  ('648a30a2-8450-45ab-8ff0-16a5f8f6e976', $t$Deltoide posterior com cabo cruzado na polia$t$, $t$Cable reverse fly (rear delts)$t$,
   $t$Coloca as polias à altura dos ombros ou um pouco mais acima. Segura o cabo esquerdo com a mão direita e vice-versa (cruzado). Com os braços quase estendidos, abre os braços para trás, levando as mãos para trás do corpo e concentrando o movimento no deltoide posterior.$t$,
   $t$Set the pulleys at shoulder height or slightly higher. Hold the left cable with your right hand and vice versa (crossed). With your arms almost straight, open your arms backward, bringing your hands behind your body and focusing the movement on the rear delts.$t$,
   $t$Usar os braços (bíceps/tríceps) em vez dos ombros para puxar o cabo. Balançar o tronco para a frente ou para trás. Usar demasiado peso e perder a amplitude de movimento.$t$,
   $t$Using the arms (biceps/triceps) instead of the shoulders to pull the cable. Swinging the torso forward or backward. Using too much weight and losing range of motion.$t$,
   $t$Mantém uma ligeira flexão fixa dos cotovelos durante todo o movimento. Pensa em "juntar as omoplatas" no final do percurso.$t$,
   $t$Keep a slight, fixed bend in your elbows throughout the movement. Think about "squeezing your shoulder blades together" at the end of the movement.$t$),
  ('34fffa56-dbe4-42f1-b950-5caa7b89d7ab', $t$Deslizamento do calcanhar$t$, $t$Heel slides$t$,
   $t$POSIÇÃO INICIAL:

- Deitar-se de barriga para cima num tapete.
- Manter as duas pernas estendidas.
- Colocar os braços relaxados ao lado do corpo.
- Manter a bacia estável e a zona lombar numa posição confortável.

EXECUÇÃO:

- Deslizar lentamente o calcanhar em direção aos glúteos.
- Fletir o joelho progressivamente, mantendo o calcanhar em contacto com a superfície.
- Chegar à amplitude de movimento confortável.
- Manter brevemente a posição.
- Deslizar o calcanhar lentamente até voltar a estender a perna.
- Repetir com controlo.$t$,
   $t$STARTING POSITION:

- Lie on your back on a mat.
- Keep both legs straight.
- Rest your arms relaxed by your sides.
- Keep your pelvis stable and your lower back in a comfortable position.

EXECUTION:

- Slowly slide your heel towards your glutes.
- Bend your knee gradually, keeping your heel in contact with the surface.
- Reach a comfortable range of motion.
- Hold the position briefly.
- Slide your heel slowly until your leg is straight again.
- Repeat with control.$t$,
   $t$- Deslizar o calcanhar demasiado depressa.
- Levantar a bacia durante a flexão.
- Fazer movimentos bruscos.
- Forçar a amplitude de flexão do joelho.
- Perder o contacto do calcanhar com a superfície.
- Compensar com rotações da anca.
- Não controlar a fase de extensão.$t$,
   $t$- Sliding the heel too fast.
- Lifting the pelvis during flexion.
- Making jerky movements.
- Forcing the knee flexion range.
- Losing contact between the heel and the surface.
- Compensating with hip rotation.
- Not controlling the extension phase.$t$,
   $t$OBJETIVO: Melhorar a mobilidade de flexão e extensão do joelho, favorecer o deslizamento articular e recuperar progressivamente a amplitude de movimento funcional.

INDICAÇÕES DO TREINADOR: Evitar compensações da bacia, controlar o percurso e não forçar a flexão do joelho. Dar prioridade à qualidade do movimento e à ausência de dor.$t$,
   $t$GOAL: Improve knee flexion and extension mobility, support joint gliding and gradually recover functional range of motion.

COACH'S NOTES: Avoid compensating with the pelvis, control the range and don't force knee flexion. Put quality of movement and the absence of pain first.$t$),
  ('7836701c-cf21-4e9b-8883-92429f75bdab', $t$Elevações na barra (pull-up)$t$, $t$Pull-up$t$,
   $t$Segura a barra com as palmas viradas para a frente, com uma pega um pouco mais larga do que os ombros. A partir de uma suspensão completa, puxa o corpo para cima até o queixo passar a barra e desce de forma controlada até estenderes os braços por completo.$t$,
   $t$Hold the bar with your palms facing forward, slightly wider than shoulder-width. From a full hang, pull your body up until your chin clears the bar, then lower under control until your arms are fully straight.$t$,
   $t$Não completar a amplitude de movimento (descer só até meio). Balançar as pernas para ganhar impulso. Encolher os ombros em vez de iniciar o movimento com as costas.$t$,
   $t$Not completing the range of motion (only lowering halfway). Swinging the legs to gain momentum. Shrugging the shoulders instead of starting the movement with the back.$t$,
   $t$Inicia o movimento a pensar em "levar os cotovelos em direção às ancas". Se ainda não tens força suficiente, usa uma banda elástica de assistência ou a máquina de elevações assistidas.$t$,
   $t$Start the movement by thinking about "bringing your elbows to your hips". If you aren't strong enough yet, use an assistance band or the assisted pull-up machine.$t$),
  ('0baf622e-aad5-47f4-a03c-e7556e1f735e', $t$Elevação alternada das pernas, deitada$t$, $t$Lying alternating leg raise$t$,
   $t$Deita-te de barriga para cima com as pernas estendidas e os braços ao lado do corpo. Mantém a bacia estável e ativa suavemente o abdómen. Eleva uma perna de forma controlada enquanto manténs a outra estável. Baixa lentamente a perna e repete o movimento com a perna contrária. Mantém a zona lombar e a bacia controladas durante todo o exercício, evitando movimentos de compensação.$t$,
   $t$Lie on your back with your legs straight and your arms by your sides. Keep your pelvis stable and gently engage your abs. Raise one leg under control while keeping the other one stable. Slowly lower the leg and repeat the movement with the opposite leg. Keep your lower back and pelvis under control throughout the exercise, avoiding compensating movements.$t$,
   $t$Arquear a zona lombar, perder o controlo da bacia, fazer o movimento demasiado depressa, elevar a perna com impulso ou suster a respiração.$t$,
   $t$Arching the lower back, losing control of the pelvis, performing the movement too fast, using momentum to raise the leg or holding your breath.$t$,
   $t$Respiração: Expira suavemente enquanto elevas a perna e inspira ao baixá-la. Mantém uma respiração fluida durante todo o movimento.$t$,
   $t$Breathing: Breathe out gently as you raise the leg and breathe in as you lower it. Keep your breathing smooth throughout the movement.$t$),
  ('2bb19b5e-31b4-4d73-9610-b78af1fb349e', $t$Elevação de gémeos de pé$t$, $t$Standing calf raise$t$,
   $t$Coloca-te de pé com os pés afastados aproximadamente à largura das ancas. Mantém as costas direitas, o abdómen suavemente ativado e o olhar em frente. Eleva lentamente os calcanhares até ficares em pontas dos pés, fazendo a força principalmente com os gémeos. Faz uma breve pausa na posição superior e desce os calcanhares de forma lenta e controlada até apoiares completamente os pés. Mantém o peso distribuído de forma uniforme entre os dois pés.$t$,
   $t$Stand with your feet about hip-width apart. Keep your back straight, your abs gently engaged and your eyes forward. Slowly raise your heels until you are on the balls of your feet, using mainly your calves. Pause briefly at the top and lower your heels slowly and under control until your feet are flat on the floor. Keep your weight evenly distributed between both feet.$t$,
   $t$Balançar o corpo, fazer o movimento com impulso, carregar o peso para a parte de fora ou de dentro dos pés, não fazer o percurso completo ou baixar os calcanhares demasiado depressa.$t$,
   $t$Swinging the body, using momentum, shifting the weight to the outside or inside of the feet, not using the full range or lowering the heels too fast.$t$,
   $t$Respiração: Expira enquanto elevas os calcanhares e inspira enquanto desces. Mantém uma respiração fluida e evita suster o ar.$t$,
   $t$Breathing: Breathe out as you raise your heels and breathe in as you lower them. Keep your breathing smooth and avoid holding your breath.$t$),
  ('80100acf-2659-4d1c-96e5-43bcfde0d139', $t$Elevação de pernas nas barras paralelas$t$, $t$Parallel bar leg raise$t$,
   $t$Apoia-te nas barras paralelas com os antebraços nos apoios e as costas encostadas ao encosto. Mantém o core ativado e eleva as pernas (joelhos fletidos ou estendidos) até as coxas ficarem paralelas ao chão ou mais acima. Baixa de forma controlada sem balançar o corpo.$t$,
   $t$Support yourself on the parallel bars with your forearms on the pads and your back against the backrest. Keep your core engaged and raise your legs (knees bent or straight) until your thighs are parallel to the floor or higher. Lower under control without swinging your body.$t$,
   $t$Usar impulso ou balanço do tronco para elevar as pernas. Arquear a zona lombar ao baixar. Não completar a amplitude de movimento.$t$,
   $t$Using momentum or swinging the torso to raise the legs. Arching the lower back on the way down. Not completing the range of motion.$t$,
   $t$Expira ao subir as pernas e mantém a contração abdominal um segundo em cima antes de baixar. Se for muito difícil, começa com os joelhos fletidos antes de passares para pernas esticadas.$t$,
   $t$Breathe out as you raise your legs and hold the abdominal contraction for one second at the top before lowering. If it is too hard, start with your knees bent before progressing to straight legs.$t$),
  ('11213311-6724-4e96-a740-0585bd65aab6', $t$Elevação de joelhos$t$, $t$Knee raises$t$,
   $t$Coloca-te de pé com os pés afastados aproximadamente à largura das ancas. Eleva um joelho em direção ao peito enquanto levas as mãos até ele para lhe tocar. Baixa a perna de forma controlada e repete o movimento com a outra perna. Alterna os dois lados, mantendo o tronco direito e o abdómen ativo.$t$,
   $t$Stand with your feet about hip-width apart. Raise one knee towards your chest while bringing your hands to it until they touch. Lower your leg under control and repeat the movement with the other leg. Alternate sides, keeping your torso upright and your abs engaged.$t$,
   $t$Inclinar demasiado o tronco para a frente.
Fazer o movimento demasiado depressa.
Não elevar o joelho o suficiente.
Perder o equilíbrio.
Relaxar o abdómen durante o movimento.
Suster a respiração.$t$,
   $t$Leaning the torso too far forward.
Performing the movement too fast.
Not raising the knee high enough.
Losing balance.
Relaxing the abs during the movement.
Holding your breath.$t$,
   $t$Respiração: Expira ao elevar o joelho e tocar-lhe com as mãos. Inspira ao baixar a perna. Mantém uma respiração contínua e controlada durante todo o exercício.$t$,
   $t$Breathing: Breathe out as you raise your knee and touch it with your hands. Breathe in as you lower your leg. Keep your breathing continuous and controlled throughout the exercise.$t$),
  ('2b4f8351-8d3f-4e97-92d6-9767dbec8abc', $t$Elevação frontal de ombros$t$, $t$Front raise$t$,
   $t$De pé, com o tronco direito e os pés afastados aproximadamente à largura das ancas. Segura um halter em cada mão com os braços estendidos junto ao corpo. Mantém uma ligeira flexão dos cotovelos e ativa o core. Eleva os braços para a frente de forma controlada até aproximadamente à altura dos ombros. Evita balançar o corpo ou usar impulso. Faz uma breve pausa na posição superior e desce lentamente até à posição inicial. Mantém os ombros relaxados e controla todo o percurso.$t$,
   $t$Stand with your torso upright and your feet about hip-width apart. Hold a dumbbell in each hand with your arms extended by your sides. Keep a slight bend in your elbows and engage your core. Raise your arms forward under control until they are roughly at shoulder height. Avoid swinging your body or using momentum. Pause briefly at the top and lower slowly to the starting position. Keep your shoulders relaxed and control the whole range.$t$,
   $t$Usar impulso ou balançar o tronco.
Elevar os braços muito acima da linha dos ombros.
Encolher os ombros durante o movimento.
Bloquear completamente os cotovelos.
Fazer a fase excêntrica demasiado depressa.
Usar um peso excessivo.
Arquear demasiado a zona lombar.
Perder a tensão do core.$t$,
   $t$Using momentum or swinging the torso.
Raising the arms too far above shoulder level.
Shrugging the shoulders during the movement.
Fully locking the elbows.
Performing the eccentric phase too fast.
Using too much weight.
Arching the lower back too much.
Losing core tension.$t$,
   $t$Respiração:
Inspira durante a descida dos halteres e expira de forma controlada enquanto elevas os braços. Evita suster a respiração durante a execução. Mantém uma respiração fluida e coordenada com o movimento.$t$,
   $t$Breathing:
Breathe in as you lower the dumbbells and breathe out under control as you raise your arms. Avoid holding your breath during the exercise. Keep your breathing smooth and coordinated with the movement.$t$),
  ('45a5cc7c-dc13-4885-ba29-248305022c5f', $t$Elevação frontal de ombros na polia$t$, $t$Cable front raise$t$,
   null,
   null,
   null,
   null,
   null,
   null),
  ('ec937850-7527-4471-815e-41a2fe7aebb1', $t$Elevação lateral de ombros com halteres$t$, $t$Dumbbell lateral raise$t$,
   null,
   null,
   null,
   null,
   null,
   null),
  ('895df40a-2836-42ad-b8fe-5bbeb5bf065c', $t$Elevação lateral de ombros unilateral na polia$t$, $t$Single-arm cable lateral raise$t$,
   $t$Posição inicial: Coloca-te de pé ao lado de uma polia baixa e segura a pega com a mão mais afastada da máquina. Mantém o braço ligeiramente fletido e o tronco estável. O abdómen deve permanecer ativo durante todo o movimento.

Execução: Eleva o braço para o lado, afastando-o do corpo até aproximadamente à altura do ombro. Mantém o movimento controlado e evita usar o impulso do tronco.

Faz uma breve pausa na parte de cima e desce lentamente até à posição inicial, mantendo uma tensão constante no deltoide.$t$,
   $t$Starting position: Stand next to a low pulley and hold the handle with the hand furthest from the machine. Keep your arm slightly bent and your torso stable. Your abs should stay engaged throughout the movement.

Execution: Raise your arm out to the side, away from your body, to roughly shoulder height. Keep the movement controlled and avoid using momentum from your torso.

Pause briefly at the top and lower slowly to the starting position, keeping constant tension on the delts.$t$,
   $t$Usar demasiado peso.
Balançar o tronco.
Elevar o ombro em direção à orelha.
Fletir e estender demasiado o cotovelo.
Subir muito acima da linha do ombro sem necessidade.$t$,
   $t$Using too much weight.
Swinging the torso.
Raising the shoulder towards the ear.
Bending and straightening the elbow too much.
Going far above shoulder level unnecessarily.$t$,
   $t$Respiração: Expira durante a elevação e inspira durante a descida.$t$,
   $t$Breathing: Breathe out as you raise your arm and breathe in as you lower it.$t$),
  ('98976b08-9534-4127-a6a0-7f761333ea0f', $t$Escada vertical (escalador)$t$, $t$Stair climber$t$,
   $t$Sobe para a máquina e coloca os dois pés de forma segura nos degraus.

Ajusta a velocidade e o nível de resistência de acordo com a tua condição física.

Mantém o tronco direito, as costas em posição neutra e o olhar em frente.

Segura os corrimões de forma leve, evitando descarregar o peso do corpo neles.

Começa o movimento alternando as pernas de forma contínua e coordenada.

Apoia os pés de forma estável nos degraus em cada movimento.

Mantém uma flexão natural das ancas, dos joelhos e dos tornozelos.

Controla o ritmo de subida sem fazer movimentos bruscos.

Mantém uma respiração constante e ao ritmo do esforço.

Termina reduzindo progressivamente a velocidade antes de saíres da máquina.$t$,
   $t$Get on the machine and place both feet safely on the steps.

Adjust the speed and resistance level to your fitness level.

Keep your torso upright, your back neutral and your eyes forward.

Hold the handrails lightly, avoiding putting your body weight on them.

Start the movement by alternating your legs in a continuous, coordinated way.

Place your feet firmly on the steps with every movement.

Keep a natural bend in your hips, knees and ankles.

Control your climbing pace without jerky movements.

Keep your breathing steady and in time with the effort.

Finish by gradually reducing the speed before stepping off the machine.$t$,
   $t$Inclinar demasiado o tronco para a frente.

Apoiar demasiado peso nos corrimões.

Manter uma postura curvada durante o exercício.

Subir os degraus de forma descontrolada.

Usar uma velocidade superior à capacidade física.

Fazer movimentos bruscos ou perder a coordenação.

Não apoiar os pés de forma estável nos degraus.

Bloquear os joelhos durante o movimento.

Suster a respiração durante o esforço.

Aumentar a intensidade demasiado depressa.$t$,
   $t$Leaning the torso too far forward.

Putting too much weight on the handrails.

Keeping a hunched posture during the exercise.

Climbing the steps without control.

Using a speed above your fitness level.

Making jerky movements or losing coordination.

Not placing the feet firmly on the steps.

Locking the knees during the movement.

Holding your breath during the effort.

Increasing the intensity too quickly.$t$,
   $t$Dá prioridade a uma postura direita e a uma execução controlada.

Mantém o abdómen ativado para estabilizar o tronco.

Evita usar os braços para suportar o peso do teu corpo.

Trabalha com uma cadência constante e sustentável.

Usa intervalos de intensidade para melhorar a capacidade cardiovascular.

Aumenta progressivamente a duração e a velocidade.

Mantém uma amplitude de movimento confortável e natural.

Ideal para melhorar a resistência cardiovascular e muscular da parte inferior do corpo.

Combina sessões contínuas com treinos intervalados de acordo com o objetivo do cliente.$t$,
   $t$Put an upright posture and controlled form first.

Keep your abs engaged to stabilise your torso.

Avoid using your arms to support your body weight.

Work at a steady, sustainable cadence.

Use intensity intervals to improve cardiovascular capacity.

Gradually increase the duration and speed.

Keep a comfortable, natural range of motion.

Ideal for improving cardiovascular endurance and lower-body muscular endurance.

Combine continuous sessions with interval training according to the client's goal.$t$),
  ('a3aa7269-ee8f-477b-acd7-1d5021baa801', $t$Extensão de quadríceps$t$, $t$Leg extension$t$,
   $t$Senta-te na máquina e ajusta o encosto para que os joelhos fiquem alinhados com o eixo de rotação da máquina. Coloca os tornozelos atrás do rolo e mantém as costas e a bacia bem apoiadas no assento. A partir de uma posição controlada, estende os joelhos, elevando o rolo até à contração máxima do quadríceps, sem fazer um movimento brusco. Mantém brevemente a posição superior e desce lentamente até à posição inicial. Mantém a tensão nos quadríceps durante todo o percurso e evita usar impulso ou levantar as ancas do assento.$t$,
   $t$Sit in the machine and adjust the back pad so your knees line up with the machine's axis of rotation. Place your ankles behind the roller and keep your back and pelvis firmly against the seat. From a controlled position, straighten your knees, raising the roller until your quads are fully contracted, without any jerky movement. Hold the top position briefly and lower slowly to the starting position. Keep tension on your quads throughout the whole range and avoid using momentum or lifting your hips off the seat.$t$,
   $t$• Usar demasiado peso.
• Fazer o movimento com impulso.
• Levantar as ancas do assento.
• Não ajustar corretamente a máquina ao eixo do joelho.
• Fazer as repetições demasiado depressa.
• Soltar o peso de forma brusca durante a fase de descida.
• Bloquear os joelhos de forma agressiva na posição final.
• Reduzir o percurso para poder usar mais carga.$t$,
   $t$• Using too much weight.
• Using momentum.
• Lifting the hips off the seat.
• Not lining up the machine correctly with the knee joint.
• Performing the reps too fast.
• Dropping the weight abruptly during the lowering phase.
• Locking the knees aggressively at the end position.
• Shortening the range to use more weight.$t$,
   $t$Respiração:
Inspirar ao baixar · Expirar ao estender$t$,
   $t$Breathing:
Breathe in as you lower · Breathe out as you extend$t$),
  ('553605e8-0a3f-4baa-a86c-87a17f415e1b', $t$Extensão de gémeos na máquina$t$, $t$Machine calf raise$t$,
   $t$Coloca-te na máquina com a almofada sobre os ombros (ou os pés na plataforma, conforme o modelo) e a ponta dos pés apoiada na borda da plataforma. Sobe os calcanhares o máximo possível, contraindo os gémeos, e baixa até sentires um bom alongamento.$t$,
   $t$Get into the machine with the pad on your shoulders (or your feet on the platform, depending on the model) and the balls of your feet on the edge of the platform. Raise your heels as high as you can, contracting your calves, then lower until you feel a good stretch.$t$,
   $t$Fazer o movimento muito depressa e sem controlo. Não baixar o suficiente para alongar o gémeo. Fletir os joelhos para ajudar.$t$,
   $t$Performing the movement very fast and without control. Not lowering enough to stretch the calf. Bending the knees to help.$t$,
   $t$Faz uma pausa breve em cima, na contração máxima, e controla bem a descida para aproveitar também o alongamento.$t$,
   $t$Pause briefly at the top, at maximum contraction, and control the way down to benefit from the stretch too.$t$),
  ('fd23e3af-4b0c-4c69-ade8-4b510fad382b', $t$Extensão de tríceps unilateral com pega de bola$t$, $t$Single-arm triceps pushdown (ball grip)$t$,
   $t$Coloca-te de frente para a polia com uma postura estável e segura a pega de bola com uma mão. Mantém o cotovelo junto ao corpo e ligeiramente fletido na posição inicial.

A partir desta posição, estende o cotovelo de forma controlada até levares a mão para baixo, concentrando-te na contração do tríceps. Mantém o ombro estável e evita que o cotovelo se desloque para a frente ou para trás.

Regressa lentamente à posição inicial, deixando o tríceps alongar sob controlo. Mantém uma tensão constante durante todo o percurso.$t$,
   $t$Stand facing the pulley with a stable posture and hold the ball grip with one hand. Keep your elbow close to your body and slightly bent in the starting position.

From this position, straighten your elbow under control, moving your hand downward and focusing on contracting your triceps. Keep your shoulder stable and don't let your elbow move forward or backward.

Return slowly to the starting position, letting your triceps stretch under control. Keep constant tension throughout the whole range.$t$,
   $t$Afastar o cotovelo do corpo.
Mexer o ombro para ganhar impulso.
Usar uma carga excessiva.
Fazer as repetições demasiado depressa.
Não completar o percurso.
Perder a estabilidade do tronco.
Relaxar completamente o tríceps entre repetições.$t$,
   $t$Moving the elbow away from the body.
Moving the shoulder to gain momentum.
Using too much weight.
Performing the reps too fast.
Not completing the range.
Losing torso stability.
Fully relaxing the triceps between reps.$t$,
   $t$Respiração:
Inspirar: durante o regresso controlado à posição inicial.
Expirar: durante a extensão do cotovelo e a fase de contração máxima.$t$,
   $t$Breathing:
Breathe in: during the controlled return to the starting position.
Breathe out: as you straighten the elbow and reach maximum contraction.$t$),
  ('df01d414-2f47-42ac-85ca-807b51f32614', $t$Extensão de tríceps com corda acima da cabeça na polia$t$, $t$Overhead cable triceps extension (rope)$t$,
   $t$De costas para a polia baixa, segura a corda com as duas mãos e coloca-a atrás da cabeça com os cotovelos fletidos e a apontar para cima. Estende os braços para cima e para a frente e volta de forma controlada sem deixar o peso cair de repente.$t$,
   $t$With your back to the low pulley, hold the rope with both hands and place it behind your head with your elbows bent and pointing up. Extend your arms up and forward, then return under control without letting the weight drop.$t$,
   $t$Abrir demasiado os cotovelos para os lados. Arquear a parte baixa das costas para ajudar. Fazer o movimento muito depressa e sem controlo no regresso.$t$,
   $t$Opening the elbows too far out to the sides. Arching the lower back to help. Performing the movement very fast and without control on the way back.$t$,
   $t$Mantém os cotovelos fixos, perto da cabeça, durante todo o percurso. Dá um passo em frente para te afastares da polia e criar uma tensão constante.$t$,
   $t$Keep your elbows fixed, close to your head, throughout the whole range. Take a step forward, away from the pulley, to create constant tension.$t$),
  ('f5d3dc4c-70f3-446e-9bdd-0ace8cd05978', $t$Extensão de tríceps na polia com barra V$t$, $t$V-bar triceps pushdown$t$,
   $t$Coloca-te de pé de frente para a polia alta, com os pés afastados aproximadamente à largura das ancas. Segura a barra V com pega neutra e mantém os cotovelos junto ao corpo. Flete ligeiramente os joelhos e ativa o core. A partir da posição inicial, estende os cotovelos e leva a barra para baixo até uma extensão confortável dos braços. Contrai os tríceps no final do percurso sem bloquear os cotovelos de forma agressiva. Regressa lentamente à posição inicial, deixando os cotovelos fletir de forma controlada. Mantém a parte superior dos braços estável durante todo o movimento.$t$,
   $t$Stand facing the high pulley with your feet about hip-width apart. Hold the V-bar with a neutral grip and keep your elbows close to your body. Bend your knees slightly and engage your core. From the starting position, straighten your elbows and bring the bar down until your arms are comfortably extended. Squeeze your triceps at the end of the range without locking your elbows aggressively. Return slowly to the starting position, letting your elbows bend under control. Keep your upper arms stable throughout the movement.$t$,
   $t$Afastar os cotovelos do corpo.
Usar o balanço do tronco para mover a carga.
Adiantar demasiado os ombros.
Mexer a parte superior dos braços em vez de isolar a extensão do cotovelo.
Usar demasiado peso.
Fazer a subida demasiado depressa.
Bloquear os cotovelos de forma brusca no final.
Reduzir demasiado a amplitude de movimento.$t$,
   $t$Moving the elbows away from the body.
Swinging the torso to move the weight.
Pushing the shoulders too far forward.
Moving the upper arms instead of isolating the elbow extension.
Using too much weight.
Performing the way up too fast.
Locking the elbows abruptly at the end.
Shortening the range of motion too much.$t$,
   $t$Respiração:
Expira enquanto estendes os braços para baixo e inspira durante o regresso controlado à posição inicial. Evita suster a respiração.$t$,
   $t$Breathing:
Breathe out as you extend your arms down and breathe in during the controlled return to the starting position. Avoid holding your breath.$t$),
  ('a21d63e5-5f14-49f8-a6c9-d62271d0bf8a', $t$Extensão de tríceps sentado com halteres$t$, $t$Seated dumbbell triceps extension$t$,
   $t$Posição inicial: Senta-te com as costas estáveis e os pés bem apoiados no chão. Segura um halter com as duas mãos e coloca-o acima da cabeça. Mantém os cotovelos a apontar para a frente e próximos um do outro, numa posição confortável.

Execução: Flete os cotovelos de forma controlada, deixando o halter descer por trás da cabeça. Mantém a parte superior dos braços relativamente estável e evita abrir demasiado os cotovelos.

Quando chegares a uma amplitude de movimento confortável, estende os cotovelos para elevar novamente o halter até à posição inicial. Contrai o tríceps na parte de cima sem bloquear os cotovelos de forma agressiva.

Mantém o tronco estável durante todo o exercício e evita compensar arqueando demasiado a zona lombar.$t$,
   $t$Starting position: Sit with your back stable and your feet flat on the floor. Hold a dumbbell with both hands and place it above your head. Keep your elbows pointing forward and close together, in a comfortable position.

Execution: Bend your elbows under control, letting the dumbbell lower behind your head. Keep your upper arms relatively stable and avoid opening your elbows too much.

When you reach a comfortable range of motion, straighten your elbows to raise the dumbbell back to the starting position. Squeeze your triceps at the top without locking your elbows aggressively.

Keep your torso stable throughout the exercise and avoid compensating by arching your lower back too much.$t$,
   $t$Abrir demasiado os cotovelos.
Mexer a parte superior dos braços durante a execução.
Arquear demasiado a zona lombar.
Usar uma carga demasiado elevada.
Deixar cair o halter depressa.
Reduzir demasiado a amplitude de movimento.$t$,
   $t$Opening the elbows too much.
Moving the upper arms during the exercise.
Arching the lower back too much.
Using too much weight.
Letting the dumbbell drop quickly.
Shortening the range of motion too much.$t$,
   $t$Respiração: Inspira durante a descida e expira durante a extensão dos cotovelos.$t$,
   $t$Breathing: Breathe in on the way down and breathe out as you straighten your elbows.$t$),
  ('963b30cf-99d3-4270-8b0e-709a66e7301a', $t$Extensão de tríceps unilateral na polia$t$, $t$Single-arm cable triceps pushdown$t$,
   $t$Coloca-te de frente para a polia e segura a pega com uma mão. Mantém o cotovelo junto ao corpo e ligeiramente à frente. Começa com o cotovelo fletido e estende o braço de forma controlada até contraíres completamente o tríceps. Regressa lentamente à posição inicial, deixando o cotovelo fletir sem perder o controlo da carga. Mantém o tronco estável durante todo o movimento e evita usar o ombro ou balançar o corpo para ganhar impulso.$t$,
   $t$Stand facing the pulley and hold the handle with one hand. Keep your elbow close to your body and slightly forward. Start with your elbow bent and straighten your arm under control until your triceps is fully contracted. Return slowly to the starting position, letting your elbow bend without losing control of the weight. Keep your torso stable throughout the movement and avoid using your shoulder or swinging your body to gain momentum.$t$,
   $t$• Afastar o cotovelo do corpo durante a extensão.
• Usar o balanço do tronco para mover a carga.
• Fazer o movimento demasiado depressa e perder o controlo.
• Fletir ou estender demasiado o pulso.
• Elevar o ombro ou compensar com o deltoide.
• Usar uma carga excessiva que impeça fazer o percurso corretamente.
• Não completar a extensão do cotovelo.
• Deixar cair a carga depressa durante a fase excêntrica.
• Rodar o tronco para conseguir mais percurso.
• Perder a tensão do tríceps ao regressar à posição inicial.$t$,
   $t$• Moving the elbow away from the body during the extension.
• Swinging the torso to move the weight.
• Performing the movement too fast and losing control.
• Bending or extending the wrist too much.
• Raising the shoulder or compensating with the delts.
• Using so much weight that you can't complete the range properly.
• Not fully straightening the elbow.
• Letting the weight drop quickly during the eccentric phase.
• Rotating the torso to get more range.
• Losing triceps tension when returning to the starting position.$t$,
   $t$Respiração:
Inspira durante a fase de regresso, quando fletes o cotovelo de forma controlada.
Expira durante a extensão do cotovelo, ao contrair o tríceps.
Mantém uma respiração fluida e evita suster o ar durante a execução.$t$,
   $t$Breathing:
Breathe in during the return phase, as you bend your elbow under control.
Breathe out as you straighten your elbow and contract your triceps.
Keep your breathing smooth and avoid holding your breath during the exercise.$t$),
  ('ff2bd425-e54d-40a1-a1cc-5a482832cf02', $t$Extensão lombar (no banco romano)$t$, $t$Back extension (Roman chair)$t$,
   $t$Coloca-te no banco romano com os pés bem presos e a bacia apoiada de forma estável no suporte. Mantém a coluna em posição neutra e ativa o abdómen.

A partir de uma posição com o tronco ligeiramente inclinado para o chão, faz uma extensão da anca, contraindo os glúteos e os isquiotibiais até alinhares o tronco com as pernas. Evita hiperestender a zona lombar no final do movimento.

Desce de forma controlada, mantendo a tensão muscular, e repete. O movimento deve partir principalmente da anca, não da coluna lombar.$t$,
   $t$Get on the Roman chair with your feet firmly secured and your pelvis resting stably on the pad. Keep your spine neutral and engage your abs.

From a position with your torso leaning slightly towards the floor, extend your hips by contracting your glutes and hamstrings until your torso is in line with your legs. Avoid hyperextending your lower back at the end of the movement.

Lower under control while keeping muscle tension, then repeat. The movement should come mainly from your hips, not from your lower spine.$t$,
   $t$Hiperestender a coluna ao chegar a cima.
Fazer o movimento principalmente com a zona lombar em vez de estender a anca.
Perder a posição neutra da coluna durante a descida.
Fazer as repetições com demasiada velocidade ou usando impulso.
Colocar o suporte demasiado alto ou demasiado baixo, comprometendo a estabilidade da bacia.
Acrescentar carga antes de dominar a técnica com o peso do corpo.$t$,
   $t$Hyperextending the spine at the top.
Performing the movement mainly with the lower back instead of extending the hips.
Losing the neutral position of the spine on the way down.
Performing the reps too fast or using momentum.
Setting the pad too high or too low, compromising pelvic stability.
Adding weight before mastering the technique with body weight.$t$,
   $t$Respiração:
Inspira durante a fase de descida, expandindo o abdómen e mantendo o tronco estável. Expira de forma controlada durante a extensão da anca e ao chegar à posição superior. Evita suster a respiração de forma prolongada.$t$,
   $t$Breathing:
Breathe in during the lowering phase, expanding your abdomen and keeping your torso stable. Breathe out under control as you extend your hips and reach the top position. Avoid holding your breath for long.$t$),
  ('9cba1928-b61e-442f-a94f-d8df772b60ab', $t$Flexões (push-up)$t$, $t$Push-up$t$,
   $t$Coloca-te em posição de prancha com as mãos apoiadas um pouco mais afastadas do que os ombros. Baixa o corpo em bloco, mantendo o core ativado, até o peito quase tocar no chão, e empurra de volta à posição inicial.$t$,
   $t$Get into a plank position with your hands slightly wider than your shoulders. Lower your body as one unit, keeping your core engaged, until your chest almost touches the floor, then push back to the starting position.$t$,
   $t$Deixar cair a anca ou levantá-la em excesso. Não baixar o suficiente. Abrir demasiado os cotovelos para os lados.$t$,
   $t$Letting the hips sag or raising them too much. Not lowering enough. Opening the elbows too far out to the sides.$t$,
   $t$Mantém o corpo em linha reta, da cabeça aos calcanhares, durante todo o movimento. Se for muito difícil, apoia os joelhos no chão para reduzir a carga.$t$,
   $t$Keep your body in a straight line from head to heels throughout the movement. If it is too hard, rest your knees on the floor to reduce the load.$t$),
  ('a21518ce-3c20-47cb-b79f-b1ee69b76255', $t$Flexão lateral com halter$t$, $t$Dumbbell side bend$t$,
   $t$De pé, segura um halter com uma mão e mantém o tronco direito. Inclina lentamente o tronco para o lado do halter, baixando o peso de forma controlada. Volta à posição inicial contraindo o abdómen e o oblíquo. Completa as repetições e troca de lado. Mantém o movimento controlado e evita rodar o tronco.$t$,
   $t$Stand holding a dumbbell in one hand and keep your torso upright. Slowly lean your torso towards the side of the dumbbell, lowering the weight under control. Return to the starting position by contracting your abs and obliques. Complete the reps and switch sides. Keep the movement controlled and avoid rotating your torso.$t$,
   $t$Inclinar-se demasiado depressa, usar demasiado peso, rodar o tronco durante o movimento, fazer ressaltos e perder a postura. Evita compensar com as pernas ou com os ombros.$t$,
   $t$Leaning too fast, using too much weight, rotating the torso during the movement, bouncing and losing your posture. Avoid compensating with your legs or shoulders.$t$,
   $t$Respiração:

Inspira ao voltar à posição inicial e expira enquanto fazes a flexão lateral, mantendo o abdómen contraído.$t$,
   $t$Breathing:

Breathe in as you return to the starting position and breathe out as you bend to the side, keeping your abs contracted.$t$),
  ('f5a1a73b-e1ee-4202-a389-a3ddb09d4748', $t$Flexões de joelhos no chão$t$, $t$Knee push-ups$t$,
   $t$Coloca-te no chão apoiando os joelhos e as mãos, com as mãos ligeiramente mais afastadas do que a largura dos ombros. Mantém o abdómen e os glúteos ativos, formando uma linha estável dos joelhos até à cabeça. Flete os cotovelos de forma controlada e desce o peito em direção ao chão, mantendo os cotovelos ligeiramente virados para trás. Empurra o chão com as mãos para regressar à posição inicial, estendendo os braços sem bloquear completamente os cotovelos. Mantém o pescoço neutro durante todo o movimento.$t$,
   $t$Get on the floor on your knees and hands, with your hands slightly wider than shoulder-width apart. Keep your abs and glutes engaged, forming a stable line from your knees to your head. Bend your elbows under control and lower your chest towards the floor, keeping your elbows pointing slightly backward. Push the floor with your hands to return to the starting position, extending your arms without fully locking your elbows. Keep your neck neutral throughout the movement.$t$,
   $t$Deixar cair a anca ou elevar demasiado os glúteos.
Afastar demasiado os cotovelos do corpo.
Fazer o movimento com demasiada velocidade.
Adiantar a cabeça durante a descida.
Encurtar o percurso.
Perder a tensão do abdómen.$t$,
   $t$Letting the hips sag or raising the glutes too much.
Moving the elbows too far away from the body.
Performing the movement too fast.
Pushing the head forward on the way down.
Shortening the range.
Losing abdominal tension.$t$,
   $t$Respiração:
Inspira durante a descida em direção ao chão e expira ao empurrar para voltar à posição inicial. Mantém uma respiração fluida e evita suster o ar.$t$,
   $t$Breathing:
Breathe in as you lower towards the floor and breathe out as you push back to the starting position. Keep your breathing smooth and avoid holding your breath.$t$),
  ('7e73354a-d093-455f-8080-fe4a136f3546', $t$Flexões na parede$t$, $t$Wall push-ups$t$,
   $t$Coloca-te de pé de frente para uma parede, com os pés afastados à largura dos ombros. Apoia as mãos na parede à altura do peito e ligeiramente mais afastadas do que os ombros. Mantém o corpo alinhado da cabeça aos pés e ativa o abdómen. Flete os cotovelos lentamente, aproximando o peito da parede. Empurra com as mãos para voltar à posição inicial. Mantém os cotovelos ligeiramente para trás e faz o movimento de forma controlada.$t$,
   $t$Stand facing a wall with your feet shoulder-width apart. Place your hands on the wall at chest height, slightly wider than your shoulders. Keep your body aligned from head to feet and engage your abs. Slowly bend your elbows, bringing your chest towards the wall. Push with your hands to return to the starting position. Keep your elbows slightly back and perform the movement under control.$t$,
   $t$Afastar demasiado os cotovelos durante o movimento. Arquear ou afundar as costas, perdendo o alinhamento do corpo. Colocar as mãos demasiado altas ou demasiado baixas. Fazer o movimento demasiado depressa e sem controlo. Afastar demasiado os pés da parede, aumentando a dificuldade sem necessidade. Não ativar o abdómen e os glúteos durante o exercício.$t$,
   $t$Opening the elbows too wide during the movement. Arching or sinking the back, losing body alignment. Placing the hands too high or too low. Performing the movement too fast and without control. Placing the feet too far from the wall, making it harder than necessary. Not engaging the abs and glutes during the exercise.$t$,
   $t$Respiração: Inspira lentamente enquanto fletes os cotovelos e aproximas o peito da parede. Expira de forma controlada enquanto empurras a parede e voltas à posição inicial. Mantém uma respiração fluida e evita suster o ar durante o exercício.$t$,
   $t$Breathing: Breathe in slowly as you bend your elbows and bring your chest towards the wall. Breathe out under control as you push the wall and return to the starting position. Keep your breathing smooth and avoid holding your breath during the exercise.$t$),
  ('e80e55fc-044e-4048-a420-2d798c542e07', $t$Gato-vaca$t$, $t$Cat-cow$t$,
   $t$Começa em quatro apoios, com as mãos alinhadas por baixo dos ombros e os joelhos por baixo das ancas.

Ao expirar, ativa suavemente o abdómen e arredonda a coluna, levando o queixo em direção ao peito.

Ao inspirar, inverte o movimento, levando o peito para a frente, estendendo suavemente a coluna e elevando o olhar sem forçar o pescoço.

Alterna lentamente entre as duas posições, coordenando o movimento com a respiração. Mantém o movimento controlado e dentro de uma amplitude confortável.$t$,
   $t$Start on all fours, with your hands in line under your shoulders and your knees under your hips.

As you breathe out, gently engage your abs and round your spine, bringing your chin towards your chest.

As you breathe in, reverse the movement by bringing your chest forward, gently extending your spine and lifting your gaze without straining your neck.

Alternate slowly between both positions, coordinating the movement with your breathing. Keep the movement controlled and within a comfortable range.$t$,
   $t$Fazer o movimento demasiado depressa.
Forçar a mobilidade da coluna.
Mexer apenas o pescoço em vez de mobilizar a coluna.
Afundar demasiado a zona lombar.
Não coordenar o movimento com a respiração.
Fazer movimentos bruscos ou sem controlo.
Afastar demasiado as mãos ou os joelhos da sua posição inicial.$t$,
   $t$Performing the movement too fast.
Forcing spinal mobility.
Moving only the neck instead of mobilising the spine.
Letting the lower back sink too much.
Not coordinating the movement with the breathing.
Making jerky or uncontrolled movements.
Moving the hands or knees too far from their starting position.$t$,
   $t$Respiração: Inspira ao levar o peito para a frente e estender suavemente a coluna (posição da vaca).
Expira ao arredondar as costas e ativar suavemente o abdómen (posição do gato).
Mantém uma respiração lenta, fluida e controlada durante todo o movimento.$t$,
   $t$Breathing: Breathe in as you bring your chest forward and gently extend your spine (cow position).
Breathe out as you round your back and gently engage your abs (cat position).
Keep your breathing slow, smooth and controlled throughout the movement.$t$),
  ('391ec78e-81b7-4023-beda-6c33465e510d', $t$Elevação de gémeos sentado$t$, $t$Seated calf raise$t$,
   $t$Senta-te na máquina com os pés apoiados na plataforma e coloca as almofadas com firmeza sobre as coxas, logo acima dos joelhos. Mantém as pontas dos pés viradas para a frente e as costas estáveis. A partir de uma posição de flexão máxima do tornozelo, empurra a plataforma com a parte da frente dos pés e eleva os calcanhares o máximo possível, fazendo uma flexão plantar controlada. Mantém a contração na parte de cima durante um instante e desce lentamente os calcanhares até conseguires um bom alongamento do solear. Evita fazer ressaltos e mantém a tensão durante todo o percurso.$t$,
   $t$Sit in the machine with your feet on the platform and place the pads firmly on your thighs, just above your knees. Keep your toes pointing forward and your back stable. From a position of maximum ankle flexion, push the platform with the front of your feet and raise your heels as high as possible in a controlled plantar flexion. Hold the contraction at the top for a moment and slowly lower your heels until you get a good stretch in the soleus. Avoid bouncing and keep tension throughout the whole range.$t$,
   $t$• Usar demasiado peso.
• Fazer ressaltos na parte de baixo.
• Não usar o percurso completo.
• Fazer as repetições demasiado depressa.
• Afastar ou deslocar os pés da plataforma.
• Descer o peso sem controlo.
• Usar o movimento dos joelhos para ganhar impulso.$t$,
   $t$• Using too much weight.
• Bouncing at the bottom.
• Not using the full range.
• Performing the reps too fast.
• Lifting or moving the feet off the platform.
• Lowering the weight without control.
• Using knee movement to gain momentum.$t$,
   $t$Respiração:
Inspirar durante a descida · Expirar durante a elevação dos calcanhares$t$,
   $t$Breathing:
Breathe in on the way down · Breathe out as you raise your heels$t$),
  ('047357be-67fa-4c36-8e77-2069d217001b', $t$Hip thrust com barra$t$, $t$Barbell hip thrust$t$,
   $t$Senta-te no chão com a parte superior das costas apoiada num banco estável e coloca a barra sobre a zona da anca, usando uma proteção almofadada para maior conforto. Flete os joelhos e coloca os pés aproximadamente à largura das ancas, mantendo as plantas dos pés bem apoiadas no chão. A partir da posição inicial, ativa o abdómen e empurra o chão com os pés para elevar a anca. Continua a extensão até chegares a uma posição em que o tronco e as coxas fiquem aproximadamente alinhados. Faz uma contração voluntária dos glúteos na parte de cima sem hiperestender a zona lombar. Desce a anca lentamente e de forma controlada até à posição inicial.$t$,
   $t$Sit on the floor with your upper back against a stable bench and place the barbell over your hips, using a pad for comfort. Bend your knees and place your feet about hip-width apart, keeping the soles firmly on the floor. From the starting position, engage your abs and push the floor with your feet to raise your hips. Keep extending until your torso and thighs are roughly in line. Squeeze your glutes deliberately at the top without hyperextending your lower back. Lower your hips slowly and under control to the starting position.$t$,
   $t$• Hiperestender a zona lombar na parte de cima.
• Colocar os pés demasiado longe ou demasiado perto do corpo.
• Empurrar principalmente com as pontas dos pés.
• Abrir ou fechar demasiado os joelhos.
• Usar uma carga que impeça controlar o movimento.
• Fazer ressaltos na parte de baixo.
• Não chegar a uma extensão completa da anca.
• Perder a posição da cabeça e do tronco.$t$,
   $t$• Hyperextending the lower back at the top.
• Placing the feet too far from or too close to the body.
• Pushing mainly with the toes.
• Opening or closing the knees too much.
• Using so much weight that you can't control the movement.
• Bouncing at the bottom.
• Not reaching full hip extension.
• Losing the position of the head and torso.$t$,
   $t$Respiração:
Inspirar durante a descida · Expirar durante a elevação da anca.
“Empurra o chão com os pés.”
“Leva a anca para cima.”
“Aperta os glúteos em cima.”
“Mantém as costelas controladas.”
“Não arqueies a zona lombar.”
“Controla a descida.”$t$,
   $t$Breathing:
Breathe in on the way down · Breathe out as you raise your hips.
“Push the floor with your feet.”
“Drive your hips up.”
“Squeeze your glutes at the top.”
“Keep your ribs under control.”
“Don't arch your lower back.”
“Control the way down.”$t$),
  ('fe96933f-eeaf-413c-99c4-149b85525490', $t$Hip thrust com halter$t$, $t$Dumbbell hip thrust$t$,
   $t$Senta-te no chão com a parte superior das costas apoiada num banco estável e coloca o halter sobre a zona da anca, usando uma proteção almofadada para maior conforto. Flete os joelhos e coloca os pés aproximadamente à largura das ancas, mantendo as plantas dos pés bem apoiadas no chão. A partir da posição inicial, ativa o abdómen e empurra o chão com os pés para elevar a anca. Continua a extensão até chegares a uma posição em que o tronco e as coxas fiquem aproximadamente alinhados. Faz uma contração voluntária dos glúteos na parte de cima sem hiperestender a zona lombar. Desce a anca lentamente e de forma controlada até à posição inicial.$t$,
   $t$Sit on the floor with your upper back against a stable bench and place the dumbbell over your hips, using a pad for comfort. Bend your knees and place your feet about hip-width apart, keeping the soles firmly on the floor. From the starting position, engage your abs and push the floor with your feet to raise your hips. Keep extending until your torso and thighs are roughly in line. Squeeze your glutes deliberately at the top without hyperextending your lower back. Lower your hips slowly and under control to the starting position.$t$,
   $t$• Hiperestender a zona lombar na parte de cima.
• Colocar os pés demasiado longe ou demasiado perto do corpo.
• Empurrar principalmente com as pontas dos pés.
• Abrir ou fechar demasiado os joelhos.
• Usar uma carga que impeça controlar o movimento.
• Fazer ressaltos na parte de baixo.
• Não chegar a uma extensão completa da anca.
• Perder a posição da cabeça e do tronco.$t$,
   $t$• Hyperextending the lower back at the top.
• Placing the feet too far from or too close to the body.
• Pushing mainly with the toes.
• Opening or closing the knees too much.
• Using so much weight that you can't control the movement.
• Bouncing at the bottom.
• Not reaching full hip extension.
• Losing the position of the head and torso.$t$,
   $t$Respiração:
Inspirar durante a descida · Expirar durante a elevação da anca.
“Empurra o chão com os pés.”
“Leva a anca para cima.”
“Aperta os glúteos em cima.”
“Mantém as costelas controladas.”
“Não arqueies a zona lombar.”
“Controla a descida.”$t$,
   $t$Breathing:
Breathe in on the way down · Breathe out as you raise your hips.
“Push the floor with your feet.”
“Drive your hips up.”
“Squeeze your glutes at the top.”
“Keep your ribs under control.”
“Don't arch your lower back.”
“Control the way down.”$t$),
  ('5d5206bf-3c38-4c34-8577-b06e20064fca', $t$Hipopressivos Nível 0.5$t$, $t$Hypopressives Level 0.5$t$,
   $t$Coloca-te de pé, sentado ou numa posição confortável, mantendo as costas alongadas e uma postura estável. Relaxa os ombros e ativa suavemente a musculatura abdominal.

Faz uma inspiração profunda e, depois, uma expiração lenta e completa. Depois de expulsares o ar, faz uma apneia respiratória breve e abre as costelas, levando suavemente o abdómen para dentro e para cima, sem inspirar.
Mantém a posição durante alguns segundos e volta a respirar normalmente antes de repetir.$t$,
   $t$Stand, sit or get into a comfortable position, keeping your back long and your posture stable. Relax your shoulders and gently engage your abdominal muscles.

Take a deep breath in, then breathe out slowly and completely. Once all the air is out, hold your breath briefly and open your ribs, gently drawing your abdomen in and up, without breathing in.
Hold the position for a few seconds and breathe normally again before repeating.$t$,
   $t$Fazer a técnica com demasiada tensão.
Elevar os ombros durante a respiração.
Inspirar durante a apneia.
Manter a apneia durante demasiado tempo.
Forçar a contração abdominal.
Perder a postura corporal.
Fazer o exercício demasiado depressa.$t$,
   $t$Performing the technique with too much tension.
Raising the shoulders while breathing.
Breathing in during the breath hold.
Holding your breath for too long.
Forcing the abdominal contraction.
Losing your body posture.
Performing the exercise too fast.$t$,
   $t$Respiração:
Inspira profundamente → expira completamente → faz uma apneia breve → abre as costelas sem inspirar → relaxa e volta a respirar normalmente.$t$,
   $t$Breathing:
Breathe in deeply → breathe out completely → hold your breath briefly → open your ribs without taking in air → relax and breathe normally again.$t$),
  ('c1372f79-cc76-442b-869e-4d05b44f0f18', $t$Hipopressivos Nível 0.7$t$, $t$Hypopressives Level 0.7$t$,
   $t$Coloca-te de pé, sentado ou numa posição confortável, mantendo as costas alongadas e uma postura estável. Relaxa os ombros e ativa suavemente a musculatura abdominal.

Faz uma inspiração profunda e, depois, uma expiração lenta e completa. Depois de expulsares o ar, faz uma apneia respiratória breve e abre as costelas, levando suavemente o abdómen para dentro e para cima, sem inspirar.
Mantém a posição durante alguns segundos e volta a respirar normalmente antes de repetir.$t$,
   $t$Stand, sit or get into a comfortable position, keeping your back long and your posture stable. Relax your shoulders and gently engage your abdominal muscles.

Take a deep breath in, then breathe out slowly and completely. Once all the air is out, hold your breath briefly and open your ribs, gently drawing your abdomen in and up, without breathing in.
Hold the position for a few seconds and breathe normally again before repeating.$t$,
   $t$Fazer a técnica com demasiada tensão.
Elevar os ombros durante a respiração.
Inspirar durante a apneia.
Manter a apneia durante demasiado tempo.
Forçar a contração abdominal.
Perder a postura corporal.
Fazer o exercício demasiado depressa.$t$,
   $t$Performing the technique with too much tension.
Raising the shoulders while breathing.
Breathing in during the breath hold.
Holding your breath for too long.
Forcing the abdominal contraction.
Losing your body posture.
Performing the exercise too fast.$t$,
   $t$Respiração:
Inspira profundamente → expira completamente → faz uma apneia breve → abre as costelas sem inspirar → relaxa e volta a respirar normalmente.$t$,
   $t$Breathing:
Breathe in deeply → breathe out completely → hold your breath briefly → open your ribs without taking in air → relax and breathe normally again.$t$),
  ('e2a6ec29-9e7e-47e9-9678-3dea12e116fd', $t$Hipopressivos Nível 1$t$, $t$Hypopressives Level 1$t$,
   $t$Coloca-te de pé, sentado ou numa posição confortável, mantendo as costas alongadas e uma postura estável. Relaxa os ombros e ativa suavemente a musculatura abdominal.

Faz uma inspiração profunda e, depois, uma expiração lenta e completa. Depois de expulsares o ar, faz uma apneia respiratória breve e abre as costelas, levando suavemente o abdómen para dentro e para cima, sem inspirar.
Mantém a posição durante alguns segundos e volta a respirar normalmente antes de repetir.$t$,
   $t$Stand, sit or get into a comfortable position, keeping your back long and your posture stable. Relax your shoulders and gently engage your abdominal muscles.

Take a deep breath in, then breathe out slowly and completely. Once all the air is out, hold your breath briefly and open your ribs, gently drawing your abdomen in and up, without breathing in.
Hold the position for a few seconds and breathe normally again before repeating.$t$,
   $t$Fazer a técnica com demasiada tensão.
Elevar os ombros durante a respiração.
Inspirar durante a apneia.
Manter a apneia durante demasiado tempo.
Forçar a contração abdominal.
Perder a postura corporal.
Fazer o exercício demasiado depressa.$t$,
   $t$Performing the technique with too much tension.
Raising the shoulders while breathing.
Breathing in during the breath hold.
Holding your breath for too long.
Forcing the abdominal contraction.
Losing your body posture.
Performing the exercise too fast.$t$,
   $t$Respiração:
Inspira profundamente → expira completamente → faz uma apneia breve → abre as costelas sem inspirar → relaxa e volta a respirar normalmente.$t$,
   $t$Breathing:
Breathe in deeply → breathe out completely → hold your breath briefly → open your ribs without taking in air → relax and breathe normally again.$t$),
  ('0a777c17-a054-42c6-9555-dc61fe56f1a3', $t$Hipopressivos Nível 2$t$, $t$Hypopressives Level 2$t$,
   $t$Coloca-te de pé, sentado ou numa posição confortável, mantendo as costas alongadas e uma postura estável. Relaxa os ombros e ativa suavemente a musculatura abdominal.

Faz uma inspiração profunda e, depois, uma expiração lenta e completa. Depois de expulsares o ar, faz uma apneia respiratória breve e abre as costelas, levando suavemente o abdómen para dentro e para cima, sem inspirar.
Mantém a posição durante alguns segundos e volta a respirar normalmente antes de repetir.$t$,
   $t$Stand, sit or get into a comfortable position, keeping your back long and your posture stable. Relax your shoulders and gently engage your abdominal muscles.

Take a deep breath in, then breathe out slowly and completely. Once all the air is out, hold your breath briefly and open your ribs, gently drawing your abdomen in and up, without breathing in.
Hold the position for a few seconds and breathe normally again before repeating.$t$,
   $t$Fazer a técnica com demasiada tensão.
Elevar os ombros durante a respiração.
Inspirar durante a apneia.
Manter a apneia durante demasiado tempo.
Forçar a contração abdominal.
Perder a postura corporal.
Fazer o exercício demasiado depressa.$t$,
   $t$Performing the technique with too much tension.
Raising the shoulders while breathing.
Breathing in during the breath hold.
Holding your breath for too long.
Forcing the abdominal contraction.
Losing your body posture.
Performing the exercise too fast.$t$,
   $t$Respiração:
Inspira profundamente → expira completamente → faz uma apneia breve → abre as costelas sem inspirar → relaxa e volta a respirar normalmente.$t$,
   $t$Breathing:
Breathe in deeply → breathe out completely → hold your breath briefly → open your ribs without taking in air → relax and breathe normally again.$t$),
  ('7d0d8826-2f9f-4f0b-a260-5cc3a1c53671', $t$Hipopressivos Nível 3$t$, $t$Hypopressives Level 3$t$,
   $t$Coloca-te de pé, sentado ou numa posição confortável, mantendo as costas alongadas e uma postura estável. Relaxa os ombros e ativa suavemente a musculatura abdominal.

Faz uma inspiração profunda e, depois, uma expiração lenta e completa. Depois de expulsares o ar, faz uma apneia respiratória breve e abre as costelas, levando suavemente o abdómen para dentro e para cima, sem inspirar.
Mantém a posição durante alguns segundos e volta a respirar normalmente antes de repetir.$t$,
   $t$Stand, sit or get into a comfortable position, keeping your back long and your posture stable. Relax your shoulders and gently engage your abdominal muscles.

Take a deep breath in, then breathe out slowly and completely. Once all the air is out, hold your breath briefly and open your ribs, gently drawing your abdomen in and up, without breathing in.
Hold the position for a few seconds and breathe normally again before repeating.$t$,
   $t$Fazer a técnica com demasiada tensão.
Elevar os ombros durante a respiração.
Inspirar durante a apneia.
Manter a apneia durante demasiado tempo.
Forçar a contração abdominal.
Perder a postura corporal.
Fazer o exercício demasiado depressa.$t$,
   $t$Performing the technique with too much tension.
Raising the shoulders while breathing.
Breathing in during the breath hold.
Holding your breath for too long.
Forcing the abdominal contraction.
Losing your body posture.
Performing the exercise too fast.$t$,
   $t$Respiração:
Inspira profundamente → expira completamente → faz uma apneia breve → abre as costelas sem inspirar → relaxa e volta a respirar normalmente.$t$,
   $t$Breathing:
Breathe in deeply → breathe out completely → hold your breath briefly → open your ribs without taking in air → relax and breathe normally again.$t$),
  ('a83bc140-3c2c-43a6-b673-43686ecbfb24', $t$Isometria de quadríceps na parede$t$, $t$Wall sit$t$,
   $t$Coloca-te de pé com as costas completamente apoiadas na parede. Desliza o tronco para baixo até chegares a uma posição de agachamento isométrico, mantendo os joelhos aproximadamente a 90° de flexão. Coloca os pés afastados à largura das ancas e ligeiramente à frente em relação aos joelhos. Mantém o abdómen ativo, a bacia em posição neutra e as costas em contacto contínuo com a parede. Pressiona os pés com firmeza contra o chão e mantém a posição durante o tempo estabelecido, respirando de forma controlada.$t$,
   $t$Stand with your back fully against the wall. Slide your torso down until you reach an isometric squat position, keeping your knees bent at about 90°. Place your feet hip-width apart and slightly in front of your knees. Keep your abs engaged, your pelvis neutral and your back in constant contact with the wall. Press your feet firmly into the floor and hold the position for the set time, breathing under control.$t$,
   $t$Colocar os pés demasiado perto ou demasiado longe da parede.
Deixar os joelhos cair para dentro.
Perder o contacto das costas com a parede.
Levantar os calcanhares do chão.
Descer a uma profundidade excessiva sem controlo.
Relaxar o abdómen e perder a posição da bacia.
Suster a respiração durante a isometria.
Distribuir o peso de forma desigual entre as duas pernas.$t$,
   $t$Placing the feet too close to or too far from the wall.
Letting the knees cave inward.
Losing contact between the back and the wall.
Lifting the heels off the floor.
Going too deep without control.
Relaxing the abs and losing the pelvic position.
Holding your breath during the isometric hold.
Distributing the weight unevenly between both legs.$t$,
   $t$Respiração:
Inspiração nasal controlada e expiração prolongada, mantendo um padrão respiratório estável durante toda a contração.$t$,
   $t$Breathing:
Controlled breath in through the nose and a long breath out, keeping a stable breathing pattern throughout the contraction.$t$),
  ('945f1a41-dfa1-41ce-99b1-d4273e5082f4', $t$Puxada ao peito$t$, $t$Lat pulldown$t$,
   $t$Senta-te na máquina e ajusta o apoio das coxas para manter o corpo estável. Agarra a barra com uma pega ligeiramente mais larga do que os ombros e mantém o peito elevado e a coluna em posição neutra. Inicia o movimento levando os ombros para baixo e para trás e, a seguir, flete os cotovelos para levar a barra em direção à parte superior do peito. Mantém os cotovelos virados para baixo e evita puxar a barra com o impulso do tronco. Faz uma breve pausa na posição final e devolve a barra lentamente à posição inicial, deixando os dorsais alongar de forma controlada.$t$,
   $t$Sit at the machine and adjust the thigh pad to keep your body stable. Grab the bar slightly wider than your shoulders and keep your chest up and your spine neutral. Start the movement by bringing your shoulders down and back, then bend your elbows to pull the bar towards your upper chest. Keep your elbows pointing down and avoid pulling the bar with momentum from your torso. Pause briefly at the end position and return the bar slowly to the starting position, letting your lats stretch under control.$t$,
   $t$• Usar demasiado peso e balançar o corpo.
• Puxar a barra para trás da nuca.
• Levar a barra em direção ao abdómen em vez da parte superior do peito.
• Elevar demasiado os ombros durante o movimento.
• Usar demasiado os bíceps em vez dos dorsais.
• Soltar a barra depressa durante a fase de subida.
• Reduzir o percurso para mover mais peso.$t$,
   $t$• Using too much weight and swinging the body.
• Pulling the bar behind the neck.
• Pulling the bar towards the abdomen instead of the upper chest.
• Raising the shoulders too much during the movement.
• Using the biceps too much instead of the lats.
• Releasing the bar quickly on the way up.
• Shortening the range to move more weight.$t$,
   $t$Respiração:
Inspirar durante a subida da barra · Expirar durante a puxada em direção ao peito$t$,
   $t$Breathing:
Breathe in as the bar goes up · Breathe out as you pull towards your chest$t$),
  ('dc35053f-eb92-4f34-be79-1473f060b4f3', $t$Puxada com braços estendidos na polia$t$, $t$Straight-arm cable pulldown$t$,
   $t$De pé de frente para a polia alta, segura a barra com os braços estendidos e uma ligeira flexão dos cotovelos. Mantendo os braços esticados, leva a barra para baixo até à altura das coxas usando as costas e volta a subir de forma controlada.$t$,
   $t$Stand facing the high pulley and hold the bar with your arms extended and a slight bend in your elbows. Keeping your arms straight, bring the bar down to thigh height using your back, then raise it again under control.$t$,
   $t$Fletir demasiado os cotovelos e transformá-lo num exercício de tríceps. Balançar o tronco para ajudar o movimento. Encolher os ombros em direção às orelhas.$t$,
   $t$Bending the elbows too much and turning it into a triceps exercise. Swinging the torso to help the movement. Shrugging the shoulders towards the ears.$t$,
   $t$Pensa em "levar os cotovelos para trás e para baixo" em vez de empurrar com os braços. Mantém uma ligeira inclinação do tronco para a frente.$t$,
   $t$Think about "bringing your elbows back and down" instead of pushing with your arms. Keep your torso leaning slightly forward.$t$),
  ('62c23062-4a5a-45d7-930b-b5d5eb81b7f4', $t$Puxada dorsal com barra em V$t$, $t$V-bar lat pulldown$t$,
   $t$Senta-te de frente para a polia e prende bem as pernas por baixo dos apoios. Segura a pega em V com as duas mãos e mantém o peito elevado e as costas em posição neutra. Inicia o movimento levando os ombros ligeiramente para baixo e para trás. Puxa a pega em direção à parte superior do peito, dirigindo os cotovelos para baixo e para trás. Mantém a contração das costas durante um instante e regressa lentamente à posição inicial, deixando os braços estender de forma controlada sem perder a tensão muscular.$t$,
   $t$Sit facing the pulley and secure your legs firmly under the pads. Hold the V-handle with both hands and keep your chest up and your back neutral. Start the movement by bringing your shoulders slightly down and back. Pull the handle towards your upper chest, driving your elbows down and back. Hold the back contraction for a moment and return slowly to the starting position, letting your arms extend under control without losing muscle tension.$t$,
   $t$Puxar o peso usando principalmente os braços.
Balançar o tronco para ganhar impulso.
Levar a pega demasiado para trás do pescoço.
Elevar os ombros durante o movimento.
Usar um peso excessivo e perder o controlo.
Soltar o peso de forma brusca durante a fase de regresso.$t$,
   $t$Pulling the weight mainly with the arms.
Swinging the torso to gain momentum.
Taking the handle too far behind the neck.
Raising the shoulders during the movement.
Using too much weight and losing control.
Releasing the weight abruptly during the return phase.$t$,
   $t$Respiração:
Inspira durante a subida controlada da pega e expira ao puxar a pega em direção ao peito. Mantém uma respiração fluida durante todo o exercício.$t$,
   $t$Breathing:
Breathe in as the handle goes up under control and breathe out as you pull it towards your chest. Keep your breathing smooth throughout the exercise.$t$),
  ('5ae74f96-ac3d-4a60-a9c5-bbbaf6a1b211', $t$Kettlebell swing$t$, $t$Kettlebell swing$t$,
   null,
   null,
   null,
   null,
   null,
   null),
  ('91f857f3-eab1-493f-b005-1edd7952a0b3', $t$Toques alternados nos calcanhares$t$, $t$Alternating heel touches$t$,
   $t$Deita-te de barriga para cima com os joelhos fletidos e os pés apoiados no chão. Mantém os braços estendidos junto ao corpo. Contrai o abdómen e eleva ligeiramente os ombros do chão. Inclina o tronco para um lado para tocar no calcanhar com a mão. Regressa ao centro e repete para o lado contrário. Alterna os dois lados de forma controlada, mantendo o abdómen ativo durante todo o movimento.$t$,
   $t$Lie on your back with your knees bent and your feet flat on the floor. Keep your arms extended by your sides. Contract your abs and lift your shoulders slightly off the floor. Lean your torso to one side to touch your heel with your hand. Return to the centre and repeat on the other side. Alternate sides under control, keeping your abs engaged throughout the movement.$t$,
   $t$Puxar o pescoço para tentar chegar ao calcanhar.
Levantar demasiado o tronco do chão.
Fazer o movimento com demasiada velocidade.
Perder a tensão do abdómen durante as repetições.
Arquear demasiado a zona lombar.
Mexer os braços sem acompanhar o movimento com o tronco.
Não controlar o regresso à posição inicial.
Suster a respiração durante o exercício.$t$,
   $t$Pulling on the neck to try to reach the heel.
Lifting the torso too far off the floor.
Performing the movement too fast.
Losing abdominal tension during the reps.
Arching the lower back too much.
Moving the arms without following the movement with the torso.
Not controlling the return to the starting position.
Holding your breath during the exercise.$t$,
   $t$Inspira ao regressar ao centro e expira enquanto rodas em direção ao calcanhar. Mantém uma respiração fluida e controlada durante todo o exercício.$t$,
   $t$Breathe in as you return to the centre and breathe out as you turn towards your heel. Keep your breathing smooth and controlled throughout the exercise.$t$),
  ('48dc0cdd-ed8a-43d2-8337-ace7a88d23be', $t$Elíptica$t$, $t$Elliptical trainer$t$,
   $t$Coloca os pés centrados nas plataformas, garantindo um apoio estável.

Segura as pegas móveis, mantendo os pulsos alinhados e os ombros relaxados.

Mantém a coluna vertebral em posição neutra, o peito aberto e o olhar em frente.

Ativa a musculatura abdominal para estabilizar a bacia e o tronco.

Inicia o movimento com uma cadência suave e progressiva.

Coordena o empurrar e o puxar dos braços com o movimento alternado das pernas.

Mantém os joelhos ligeiramente fletidos, evitando bloquear as articulações.

Mantém os pés apoiados nas plataformas durante todo o percurso.

Ajusta a resistência e a velocidade para manteres uma intensidade de acordo com o objetivo da sessão.

Controla o movimento sem ressaltos nem acelerações descontroladas.

Termina com uma fase de recuperação progressiva antes de parares.

OBJETIVO: Desenvolver a capacidade cardiovascular, melhorar a resistência muscular e trabalhar de forma coordenada a parte superior e inferior do corpo com um exercício de baixo impacto.$t$,
   $t$Place your feet in the centre of the platforms, making sure they are stable.

Hold the moving handles, keeping your wrists aligned and your shoulders relaxed.

Keep your spine neutral, your chest open and your eyes forward.

Engage your abdominal muscles to stabilise your pelvis and torso.

Start the movement with a smooth, progressive cadence.

Coordinate the pushing and pulling of your arms with the alternating movement of your legs.

Keep your knees slightly bent, avoiding locking your joints.

Keep your feet on the platforms throughout the whole range.

Adjust the resistance and speed to keep an intensity that matches the goal of the session.

Control the movement without bouncing or uncontrolled acceleration.

Finish with a gradual recovery phase before you stop.

GOAL: Develop cardiovascular capacity, improve muscular endurance and work the upper and lower body in coordination through a low-impact exercise.$t$,
   $t$Curvar as costas e adiantar demasiado a cabeça.
Inclinar o tronco para a frente.

Bloquear os joelhos durante o percurso.

Levantar os calcanhares ou perder o contacto com as plataformas.

Puxar as pegas usando apenas os braços.

Encolher os ombros e criar tensão no pescoço.

Perder a coordenação entre braços e pernas.

Usar uma resistência excessiva que altere a técnica.

Manter uma cadência irregular.

Fazer movimentos bruscos ou demasiado amplos.

Não controlar a respiração durante o esforço.$t$,
   $t$Hunching the back and pushing the head too far forward.
Leaning the torso forward.

Locking the knees during the movement.

Lifting the heels or losing contact with the platforms.

Pulling the handles using only the arms.

Shrugging the shoulders and creating neck tension.

Losing coordination between arms and legs.

Using so much resistance that technique changes.

Keeping an uneven cadence.

Making jerky or overly wide movements.

Not controlling your breathing during the effort.$t$,
   $t$Faz entre 5 e 8 minutos de aquecimento progressivo quando a elíptica for o exercício principal.

Mantém uma postura direita e uma ativação abdominal constante.

Usa as pegas móveis para envolver ativamente a parte superior do corpo.

Alterna sessões contínuas de intensidade moderada com intervalos de intensidade elevada.

Controla a intensidade através da perceção subjetiva do esforço.

Ajusta a resistência sem comprometer a fluidez do movimento.

Evita descarregar o peso do corpo nas pegas.

Mantém uma cadência estável e uma respiração ritmada.

Aumenta progressivamente o volume de treino.

Usa a elíptica como ferramenta de aquecimento, condicionamento cardiovascular ou trabalho de resistência metabólica.$t$,
   $t$Do 5 to 8 minutes of progressive warm-up when the elliptical is the main exercise.

Keep an upright posture and constant abdominal engagement.

Use the moving handles to actively involve your upper body.

Alternate continuous moderate-intensity sessions with high-intensity intervals.

Control the intensity using your rate of perceived exertion.

Adjust the resistance without compromising the smoothness of the movement.

Avoid putting your body weight on the handles.

Keep a stable cadence and rhythmic breathing.

Gradually increase your training volume.

Use the elliptical as a tool for warming up, cardiovascular conditioning or metabolic endurance work.$t$),
  ('7bc4d52d-717c-45bb-9093-f3f7039b35cc', $t$Mobilidade de ombros$t$, $t$Shoulder mobility$t$,
   $t$POSIÇÃO INICIAL:

- Colocar-se de pé com os pés afastados à largura das ancas.
- Manter a coluna em posição neutra.
- Braços relaxados ao lado do corpo.
- Manter o abdómen ligeiramente ativo.

EXECUÇÃO:

- Elevar lentamente os dois ombros em direção às orelhas.
- Levá-los para trás com um movimento circular controlado.
- Descer os ombros e completar o círculo.
- Repetir o movimento no sentido inverso.
- Progredir para movimentos circulares dos braços se a amplitude articular o permitir.$t$,
   $t$STARTING POSITION:

- Stand with your feet hip-width apart.
- Keep your spine neutral.
- Arms relaxed on both sides of your body.
- Keep your abs slightly engaged.

EXECUTION:

- Slowly raise both shoulders towards your ears.
- Move them back in a controlled circular movement.
- Lower your shoulders and complete the circle.
- Repeat the movement in the opposite direction.
- Progress to circular arm movements if your range of motion allows it.$t$,
   $t$- Elevar demasiado os ombros, criando tensão no pescoço.
- Fazer movimentos demasiado rápidos.
- Arquear a zona lombar.
- Perder o controlo das omoplatas.
- Forçar a amplitude articular.
- Manter a respiração bloqueada.
- Compensar com movimentos do tronco.
- Fazer círculos assimétricos.$t$,
   $t$- Raising the shoulders too much and creating neck tension.
- Making movements that are too fast.
- Arching the lower back.
- Losing control of the shoulder blades.
- Forcing the range of motion.
- Holding your breath.
- Compensating with torso movements.
- Making uneven circles.$t$,
   $t$INDICAÇÕES DO TREINADOR: Evitar compensações lombares, manter o pescoço relaxado e respeitar a amplitude articular individual. Dar prioridade ao controlo do movimento e à coordenação escapuloumeral.$t$,
   $t$COACH'S NOTES: Avoid compensating with the lower back, keep the neck relaxed and respect your individual range of motion. Put control of the movement and scapulohumeral coordination first.$t$),
  ('62554507-2467-47dc-814e-5d9b03a577db', $t$Natação$t$, $t$Swimming$t$,
   $t$Nadar de forma contínua, mantendo uma técnica adequada e um ritmo controlado. Coordenar a respiração com os movimentos dos braços e das pernas. Manter o corpo alinhado e aumentar ou reduzir a intensidade de acordo com o objetivo do treino.$t$,
   $t$Swim continuously, keeping good technique and a controlled pace. Coordinate your breathing with your arm and leg movements. Keep your body aligned and raise or lower the intensity according to your training goal.$t$,
   $t$Má posição do corpo, com a cabeça demasiado elevada.
Não coordenar corretamente a respiração com os movimentos.
Fazer movimentos demasiado rápidos ou descontrolados.
Fletir demasiado os joelhos durante a pernada.
Cruzar os braços ou as pernas durante o deslocamento.
Suster a respiração em vez de manter uma respiração regular.
Começar a uma intensidade demasiado alta e perder o ritmo.
Não manter uma técnica adequada ao aumentar a velocidade.
Não respeitar os descansos e a recuperação necessários.$t$,
   $t$Poor body position, with the head too high.
Not coordinating the breathing properly with the movements.
Making movements that are too fast or uncontrolled.
Bending the knees too much during the kick.
Crossing the arms or legs while moving.
Holding your breath instead of breathing regularly.
Starting at too high an intensity and losing your pace.
Not keeping good technique as the speed increases.
Not respecting the rest and recovery you need.$t$,
   null,
   null),
  ('ecabc4f9-718f-4fc7-af34-aa0caff7bdf9', $t$Aberturas posteriores com halteres$t$, $t$Dumbbell rear delt fly$t$,
   null,
   null,
   $t$• Usar demasiado peso Reduz o percurso efetivo e provoca compensações com o corpo. Usa uma carga que consigas controlar durante toda a série.
• Balançar o tronco Cria impulso e reduz o controlo do exercício. Mantém o tronco estável durante toda a execução.
• Encolher os ombros Favorece a participação excessiva dos trapézios superiores. Mantém os ombros afastados das orelhas.
• Fletir demasiado os cotovelos Transforma o movimento numa ação parecida com uma remada e altera o estímulo muscular. Conserva uma ligeira flexão fixa dos cotovelos.
• Elevar demasiado os halteres Pode favorecer compensações e perda de controlo. Para a elevação aproximadamente quando os braços ficarem alinhados com o tronco.
• Deixar cair os halteres Reduz o controlo da fase excêntrica. Desce lentamente, mantendo a tensão muscular.
• Arredondar demasiado as costas Compromete a posição do tronco sob carga. Mantém a coluna em posição neutra e o abdómen ativado.

8. Fazer movimentos bruscos Dificulta o controlo e a estabilidade dos ombros. Faz cada repetição de forma fluida e controlada.$t$,
   $t$• Using too much weight Reduces the effective range and makes the body compensate. Use a weight you can control for the whole set.
• Swinging the torso Creates momentum and reduces control of the exercise. Keep your torso stable throughout.
• Shrugging the shoulders Makes the upper traps take over. Keep your shoulders away from your ears.
• Bending the elbows too much Turns the movement into something like a row and changes the muscle stimulus. Keep a slight, fixed bend in your elbows.
• Raising the dumbbells too high Can lead to compensation and loss of control. Stop roughly when your arms are in line with your torso.
• Letting the dumbbells drop Reduces control of the eccentric phase. Lower slowly, keeping muscle tension.
• Rounding the back too much Compromises the position of the torso under load. Keep your spine neutral and your abs engaged.

8. Making jerky movements Makes it harder to control and stabilise the shoulders. Perform each rep in a smooth, controlled way.$t$,
   null,
   null),
  ('bfcb1f56-7e51-4049-ae4a-467505f2336f', $t$Kickback de glúteo de gatas com joelho fletido$t$, $t$Bent-knee glute kickback (on all fours)$t$,
   $t$Coloca-te de gatas, com as mãos por baixo dos ombros e os joelhos por baixo das ancas. Mantém o joelho da perna de trabalho fletido aproximadamente a 90°. Eleva o pé em direção ao teto com uma extensão da anca, mantendo a bacia estável e evitando arquear demasiado a zona lombar. Sobe até chegares à contração máxima do glúteo e desce de forma controlada sem apoiar completamente a perna.$t$,
   $t$Get on all fours, with your hands under your shoulders and your knees under your hips. Keep the knee of your working leg bent at about 90°. Raise your foot towards the ceiling by extending your hip, keeping your pelvis stable and avoiding arching your lower back too much. Go up until your glute is fully contracted, then lower under control without fully resting your leg.$t$,
   $t$Arquear demasiado a zona lombar. Rodar ou abrir a bacia durante o movimento. Elevar a perna com impulso. Perder a posição neutra da coluna. Fazer um percurso demasiado curto. Não controlar a fase de descida.$t$,
   $t$Arching the lower back too much. Rotating or opening the pelvis during the movement. Using momentum to raise the leg. Losing the neutral position of the spine. Using a range that is too short. Not controlling the lowering phase.$t$,
   $t$Respiração:
Inspira durante a fase de descida da perna e expira durante a elevação, mantendo o abdómen ativo e evitando suster a respiração.$t$,
   $t$Breathing:
Breathe in as you lower the leg and breathe out as you raise it, keeping your abs engaged and avoiding holding your breath.$t$),
  ('71a91d85-5ae9-49b6-a8ad-0b3f953bfb26', $t$Kickback de glúteo na polia$t$, $t$Cable glute kickback$t$,
   $t$Coloca uma tornozeleira no tornozelo e prende-a à polia baixa. Fica de frente para a máquina e segura-te com firmeza para manter o equilíbrio.
Mantém as costas direitas, o abdómen ativado e uma ligeira flexão na perna de apoio. A partir desta posição, leva a perna para trás com uma extensão da anca, concentrando-te em contrair o glúteo.
Faz o movimento de forma controlada, sem arquear demasiado a zona lombar. Mantém uma breve pausa no final do percurso e regressa lentamente à posição inicial.$t$,
   $t$Put an ankle strap on your ankle and attach it to the low pulley. Stand facing the machine and hold on firmly to keep your balance.
Keep your back straight, your abs engaged and a slight bend in your supporting leg. From this position, move your leg back by extending your hip, focusing on contracting your glute.
Perform the movement under control, without arching your lower back too much. Pause briefly at the end of the range and return slowly to the starting position.$t$,
   $t$Arquear demasiado a zona lombar.
Rodar a anca durante o movimento.
Usar demasiado peso.
Fazer o movimento com impulso.
Fletir ou estender demasiado o joelho.
Não controlar o regresso da perna.
Inclinar demasiado o tronco.$t$,
   $t$Arching the lower back too much.
Rotating the hips during the movement.
Using too much weight.
Using momentum.
Bending or straightening the knee too much.
Not controlling the return of the leg.
Leaning the torso too much.$t$,
   $t$Inspira ao trazer a perna de volta à posição inicial e expira enquanto levas a perna para trás e contrais o glúteo.
Objetivo:
Desenvolver e fortalecer os glúteos, especialmente o glúteo máximo, melhorando a extensão da anca e o controlo da musculatura posterior.$t$,
   $t$Breathe in as you bring your leg back to the starting position and breathe out as you move your leg back and contract your glute.
Goal:
Develop and strengthen the glutes, especially the gluteus maximus, improving hip extension and control of the posterior muscles.$t$),
  ('024dc382-c3cd-407f-bdd2-09eefc157bdc', $t$Peso morto com barra$t$, $t$Barbell deadlift$t$,
   $t$Coloca a barra no chão, aproximadamente sobre o meio do pé. Coloca os pés à largura das ancas e aproxima as canelas da barra. Leva a anca para trás, flete os joelhos e agarra a barra ligeiramente por fora das pernas. Mantém as costas neutras, o peito aberto e o core bem ativado. Antes de iniciar o movimento, cria tensão na barra e mantém os braços completamente estendidos. Empurra o chão com os pés e estende ao mesmo tempo os joelhos e as ancas, mantendo a barra junto ao corpo durante todo o percurso. Termina com as ancas completamente estendidas, sem hiperestender a zona lombar. Desce a barra de forma controlada, levando primeiro a anca para trás e depois fletindo os joelhos.$t$,
   $t$Place the barbell on the floor, roughly over the middle of your foot. Set your feet hip-width apart and bring your shins close to the bar. Push your hips back, bend your knees and grab the bar just outside your legs. Keep your back neutral, your chest open and your core firmly engaged. Before starting the movement, create tension on the bar and keep your arms fully straight. Push the floor with your feet and extend your knees and hips at the same time, keeping the bar close to your body throughout the whole range. Finish with your hips fully extended, without hyperextending your lower back. Lower the bar under control, pushing your hips back first and then bending your knees.$t$,
   $t$Arredondar demasiado a zona lombar.
Afastar a barra do corpo.
Puxar apenas com as costas.
Elevar a anca demasiado depressa ao iniciar o movimento.
Hiperestender a zona lombar no final.
Perder a tensão do abdómen.
Usar uma carga superior à capacidade técnica.
Fazer a fase de descida demasiado depressa.$t$,
   $t$Rounding the lower back too much.
Letting the bar move away from the body.
Pulling only with the back.
Raising the hips too fast at the start of the movement.
Hyperextending the lower back at the end.
Losing abdominal tension.
Using more weight than your technique can handle.
Performing the lowering phase too fast.$t$,
   $t$Respiração:
Inspira profundamente antes de iniciar cada repetição e cria pressão abdominal, mantendo o core firme durante a subida. Expulsa o ar de forma controlada depois de passares a parte mais exigente do movimento ou ao terminar a repetição. Recupera a respiração e volta a criar tensão abdominal antes de começares a repetição seguinte.$t$,
   $t$Breathing:
Take a deep breath before starting each rep and create abdominal pressure, keeping your core firm on the way up. Let the air out under control once you have passed the hardest part of the movement or at the end of the rep. Recover your breath and create abdominal tension again before starting the next rep.$t$),
  ('a55d1de0-5b6c-43ec-b334-0ea74eb88128', $t$Peso morto romeno com halteres$t$, $t$Dumbbell Romanian deadlift$t$,
   $t$Coloca-te de pé com os pés afastados aproximadamente à largura das ancas e segura um halter em cada mão à frente das coxas.

Mantém as costas direitas, o peito aberto e o abdómen ativado. Flete ligeiramente os joelhos e leva as ancas para trás enquanto desces os halteres junto às pernas.

Baixa de forma controlada até sentires um bom alongamento nos isquiotibiais, mantendo a coluna em posição neutra. A partir desta posição, empurra as ancas para a frente e contrai os glúteos para voltar à posição inicial.$t$,
   $t$Stand with your feet about hip-width apart and hold a dumbbell in each hand in front of your thighs.

Keep your back straight, your chest open and your abs engaged. Bend your knees slightly and push your hips back as you lower the dumbbells close to your legs.

Lower under control until you feel a good stretch in your hamstrings, keeping your spine neutral. From this position, push your hips forward and squeeze your glutes to return to the starting position.$t$,
   $t$Arredondar as costas.
Fletir demasiado os joelhos.
Afastar os halteres do corpo.
Baixar para além da tua amplitude de mobilidade.
Fazer o movimento principalmente com as costas.
Levar as ancas para a frente demasiado depressa.
Usar um peso excessivo.
Não controlar a fase de descida.$t$,
   $t$Rounding the back.
Bending the knees too much.
Letting the dumbbells move away from the body.
Lowering beyond your available range of mobility.
Performing the movement mainly with the back.
Pushing the hips forward too fast.
Using too much weight.
Not controlling the lowering phase.$t$,
   $t$Respiração:
Inspira durante a descida enquanto levas as ancas para trás e expira ao subir, estendendo as ancas e contraindo os glúteos.$t$,
   $t$Breathing:
Breathe in on the way down as you push your hips back and breathe out on the way up, extending your hips and squeezing your glutes.$t$),
  ('6583ed5f-360e-4d5f-a78a-2da830a8da3c', $t$Prancha frontal$t$, $t$Front plank$t$,
   $t$Coloca-te de barriga para baixo e apoia os antebraços e as pontas dos pés no chão. Mantém os cotovelos por baixo dos ombros. Ativa o abdómen e os glúteos, mantendo a cabeça, as costas e as ancas alinhadas. Mantém a posição sem deixar cair nem elevar demasiado a anca. Respira de forma controlada durante todo o exercício.$t$,
   $t$Get face down and rest your forearms and toes on the floor. Keep your elbows under your shoulders. Engage your abs and glutes, keeping your head, back and hips aligned. Hold the position without letting your hips sag or raising them too much. Breathe under control throughout the exercise.$t$,
   $t$Deixar cair as ancas.
Elevar demasiado a anca.
Arquear demasiado a zona lombar.
Colocar os cotovelos demasiado à frente.
Elevar ou baixar demasiado a cabeça.
Suster a respiração.
Manter a posição perdendo a técnica.$t$,
   $t$Letting the hips sag.
Raising the hips too much.
Arching the lower back too much.
Placing the elbows too far forward.
Raising or lowering the head too much.
Holding your breath.
Holding the position while losing technique.$t$,
   $t$Respiração: Inspira de forma controlada pelo nariz e expira lentamente pela boca, mantendo o abdómen ativo. Não sustenhas a respiração e mantém um ritmo constante durante todo o exercício.$t$,
   $t$Breathing: Breathe in under control through your nose and breathe out slowly through your mouth, keeping your abs engaged. Don't hold your breath and keep a steady rhythm throughout the exercise.$t$),
  ('fa9f9dfe-c8fb-4a44-ab3b-d7b664700de1', $t$Prensa inclinada$t$, $t$Incline leg press$t$,
   $t$Coloca os pés na plataforma aproximadamente à largura dos ombros, com as pontas ligeiramente viradas para fora. Mantém as costas e a bacia bem apoiadas contra o encosto. Desbloqueia o travão e desce a plataforma de forma controlada, fletindo os joelhos e a anca enquanto manténs os joelhos alinhados com a direção dos pés. Desce até uma amplitude de movimento confortável, sem perder a posição da bacia nem descolar a zona lombar do encosto. Empurra a plataforma de forma firme e controlada, estendendo os joelhos e a anca. Evita bloquear completamente os joelhos no final da repetição.$t$,
   $t$Place your feet on the platform about shoulder-width apart, with your toes pointing slightly outward. Keep your back and pelvis firmly against the back pad. Release the safety lock and lower the platform under control, bending your knees and hips while keeping your knees in line with the direction of your feet. Lower until you reach a comfortable range of motion without losing your pelvic position or lifting your lower back off the pad. Push the platform firmly and under control, extending your knees and hips. Avoid fully locking your knees at the end of the rep.$t$,
   $t$Usar uma carga excessiva.
• Reduzir demasiado a amplitude de movimento.
• Deixar os joelhos ir para dentro.
• Levantar os calcanhares da plataforma.
• Afastar a bacia ou a zona lombar do encosto.
• Bloquear os joelhos de forma agressiva no final.
• Fazer a fase de descida demasiado depressa.
• Perder o controlo da plataforma durante a execução.$t$,
   $t$Using too much weight.
• Shortening the range of motion too much.
• Letting the knees move inward.
• Lifting the heels off the platform.
• Moving the pelvis or lower back away from the pad.
• Locking the knees aggressively at the end.
• Performing the lowering phase too fast.
• Losing control of the platform during the exercise.$t$,
   $t$Respiração: Inspirar durante a descida e expirar durante o empurrão$t$,
   $t$Breathing: Breathe in on the way down and breathe out as you push$t$),
  ('df0e146d-bf43-4f9c-ae3a-9f05a17469d5', $t$Supino com halteres$t$, $t$Dumbbell bench press$t$,
   $t$Deita-te de barriga para cima num banco plano com um halter em cada mão. Apoia bem os pés no chão e mantém os glúteos, a parte superior das costas e a cabeça em contacto com o banco.

Coloca os halteres à altura do peito, com os cotovelos ligeiramente abaixo da linha dos ombros. Ativa o core e mantém as omoplatas recolhidas e estabilizadas.

Inspira profundamente e começa a descer os halteres de forma controlada, mantendo os antebraços relativamente verticais e os cotovelos numa posição natural em relação ao tronco.

Desce até uma amplitude de movimento confortável e controlada, evitando perder a estabilidade dos ombros.

A partir da posição inferior, empurra os halteres para cima com potência, seguindo uma trajetória ligeiramente convergente, até os aproximares por cima do peito.

Mantém o controlo durante todo o movimento e evita juntar os halteres de forma brusca na parte de cima.

Prioridade: estabilidade dos ombros, controlo da carga, amplitude de movimento e execução simétrica.$t$,
   $t$Lie on your back on a flat bench with a dumbbell in each hand. Plant your feet firmly on the floor and keep your glutes, upper back and head in contact with the bench.

Position the dumbbells at chest height, with your elbows slightly below shoulder level. Engage your core and keep your shoulder blades retracted and stable.

Take a deep breath and start lowering the dumbbells under control, keeping your forearms fairly vertical and your elbows in a natural position relative to your torso.

Lower until you reach a comfortable, controlled range of motion, without losing shoulder stability.

From the bottom position, push the dumbbells up powerfully, following a slightly converging path, until they come close together over your chest.

Keep control throughout the movement and avoid bringing the dumbbells together abruptly at the top.

Priority: shoulder stability, control of the weight, range of motion and symmetrical form.$t$,
   $t$Afastar demasiado os cotovelos do corpo.
Levantar os ombros do banco.
Fazer ressalto com os halteres no peito.
Usar demasiado peso.
Perder o controlo durante a descida.
Bloquear completamente os cotovelos.
Levantar os pés do chão.
Arquear demasiado a zona lombar.$t$,
   $t$Moving the elbows too far away from the body.
Lifting the shoulders off the bench.
Bouncing the dumbbells off the chest.
Using too much weight.
Losing control on the way down.
Fully locking the elbows.
Lifting the feet off the floor.
Arching the lower back too much.$t$,
   $t$Respiração:
Inspira durante a descida dos halteres e expira enquanto os empurras para cima.$t$,
   $t$Breathing:
Breathe in as you lower the dumbbells and breathe out as you push them up.$t$),
  ('ba69ed65-f77e-4849-bc1e-a60e5f20db74', $t$Supino declinado com barra$t$, $t$Decline barbell bench press$t$,
   $t$Deita-te no banco declinado com os pés bem presos. Segura a barra com uma pega um pouco mais larga do que os ombros, baixa-a de forma controlada até à parte inferior do peito e empurra para cima sem bloquear totalmente os cotovelos.$t$,
   $t$Lie on the decline bench with your feet well secured. Hold the bar slightly wider than your shoulders, lower it under control to your lower chest and push up without fully locking your elbows.$t$,
   $t$Fazer ressalto com a barra no peito. Baixar a barra demasiado acima (em direção ao pescoço) em vez de a levar à parte inferior do peito. Não manter as omoplatas recolhidas.$t$,
   $t$Bouncing the bar off the chest. Lowering the bar too high (towards the neck) instead of to the lower chest. Not keeping the shoulder blades retracted.$t$,
   $t$Pede sempre ajuda a um colega ou usa a gaiola de segurança ao trabalhar com cargas altas neste ângulo. Mantém os pés firmes nos apoios durante todo o movimento.$t$,
   $t$Always ask a partner for help or use a safety rack when working with heavy weights at this angle. Keep your feet firmly in the supports throughout the movement.$t$),
  ('59c88ed0-660d-4294-8296-e4185b4848bd', $t$Supino inclinado com halteres$t$, $t$Incline dumbbell bench press$t$,
   $t$Ajusta o banco a uma inclinação aproximada de 30°. Senta-te com um halter em cada mão e apoia-os nas coxas. Deita-te de forma controlada e coloca os halteres à altura do peito, com os cotovelos ligeiramente abaixo da linha dos ombros.

Empurra os halteres para cima seguindo uma trajetória natural e ligeiramente convergente, sem bloquear os cotovelos de forma agressiva. Mantém as omoplatas recolhidas e para baixo, o tórax estável e os pés bem apoiados no chão.

Desce os halteres de forma controlada até uma amplitude de movimento confortável e consistente, mantendo o controlo da carga. Evita fazer ressaltos, perder a posição das omoplatas ou elevar os ombros em direção às orelhas.

Objetivo técnico: maximizar a tensão no peitoral com um movimento estável, controlado e reproduzível, dando prioridade à qualidade de cada repetição e não à carga usada.$t$,
   $t$Set the bench to an incline of about 30°. Sit with a dumbbell in each hand and rest them on your thighs. Lie back under control and position the dumbbells at chest height, with your elbows slightly below shoulder level.

Push the dumbbells up along a natural, slightly converging path, without locking your elbows aggressively. Keep your shoulder blades retracted and down, your ribcage stable and your feet flat on the floor.

Lower the dumbbells under control until you reach a comfortable, consistent range of motion, keeping control of the weight. Avoid bouncing, losing your shoulder blade position or raising your shoulders towards your ears.

Technical goal: maximise tension on the chest through a stable, controlled and repeatable movement, putting the quality of each rep before the weight used.$t$,
   $t$Usar uma inclinação demasiado alta.
Afastar demasiado os cotovelos do corpo.
Levantar os ombros do banco.
Arquear demasiado a zona lombar.
Usar demasiado peso.
Baixar os halteres demasiado depressa.
Juntar os halteres de forma brusca na parte de cima.
Bloquear completamente os cotovelos.$t$,
   $t$Setting the incline too high.
Moving the elbows too far away from the body.
Lifting the shoulders off the bench.
Arching the lower back too much.
Using too much weight.
Lowering the dumbbells too fast.
Bringing the dumbbells together abruptly at the top.
Fully locking the elbows.$t$,
   $t$Respiração:
Inspira durante a descida dos halteres e expira enquanto os empurras para cima.$t$,
   $t$Breathing:
Breathe in as you lower the dumbbells and breathe out as you push them up.$t$),
  ('a5659c31-efe5-48c1-b25d-8b3902f427c2', $t$Press de peito declinado na máquina$t$, $t$Decline machine chest press$t$,
   $t$Ajusta o assento e a posição da máquina para que as pegas fiquem aproximadamente à altura da parte média-baixa do peito. Apoia bem as costas e a cabeça no encosto e mantém os pés estáveis no chão.

Segura as pegas com firmeza e recolhe ligeiramente as omoplatas. Empurra de forma controlada até estenderes os braços sem bloquear os cotovelos de forma agressiva.

Desce lentamente a carga, levando os cotovelos para baixo e ligeiramente para fora, mantendo o controlo durante todo o percurso. Procura uma amplitude de movimento ampla e confortável, sem perder a posição dos ombros.

Mantém o tronco estável e evita descolar as costas do encosto ou usar impulso. Expira durante o empurrão e inspira durante a fase de descida.$t$,
   $t$Adjust the seat and the position of the machine so the handles are roughly level with your mid-lower chest. Rest your back and head firmly against the pad and keep your feet stable on the floor.

Hold the handles with a firm grip and slightly retract your shoulder blades. Push under control until your arms are extended, without locking your elbows aggressively.

Lower the weight slowly, moving your elbows down and slightly outward, keeping control throughout the whole range. Aim for a wide, comfortable range of motion without losing your shoulder position.

Keep your torso stable and avoid lifting your back off the pad or using momentum. Breathe out as you push and breathe in during the lowering phase.$t$,
   $t$Usar uma carga excessiva e perder o controlo do movimento.
Afastar demasiado os cotovelos do corpo.
Encurtar o percurso para mover mais peso.
Elevar os ombros durante o empurrão.
Descolar as costas ou a cabeça do encosto.
Bloquear os cotovelos de forma agressiva no final do movimento.
Fazer ressaltos na fase excêntrica.
Usar impulso em vez de manter a tensão muscular.$t$,
   $t$Using too much weight and losing control of the movement.
Moving the elbows too far away from the body.
Shortening the range to move more weight.
Raising the shoulders during the push.
Lifting the back or head off the pad.
Locking the elbows aggressively at the end of the movement.
Bouncing in the eccentric phase.
Using momentum instead of keeping muscle tension.$t$,
   $t$Respiração:
Inspirar: durante a fase de descida da carga.
Expirar: durante a fase de empurrar, enquanto aproximas as pegas até completar a repetição.$t$,
   $t$Breathing:
Breathe in: during the lowering phase.
Breathe out: during the pushing phase, as you bring the handles together to complete the rep.$t$),
  ('da488a95-177a-49de-9b7e-f7b96bb67772', $t$Prensa de pernas horizontal$t$, $t$Horizontal leg press$t$,
   $t$Senta-te na máquina com as costas e a zona lombar bem apoiadas no encosto. Coloca os pés na plataforma à largura dos ombros. Empurra a plataforma estendendo as pernas sem bloquear totalmente os joelhos e volta a fletir de forma controlada.$t$,
   $t$Sit in the machine with your back and lower back well supported by the pad. Place your feet on the platform shoulder-width apart. Push the platform by extending your legs without fully locking your knees, then bend them again under control.$t$,
   $t$Bloquear completamente os joelhos ao estender. Descolar a zona lombar do encosto. Baixar demasiado o percurso, deixando os joelhos aproximarem-se muito do peito e arredondando a parte baixa das costas.$t$,
   $t$Fully locking the knees when extending. Lifting the lower back off the pad. Lowering too far so the knees come very close to the chest, rounding the lower back.$t$,
   $t$Ajusta o encosto e a posição dos pés de acordo com a tua mobilidade. Mantém um ritmo controlado, sem fazer ressaltos em baixo.$t$,
   $t$Adjust the back pad and foot position to suit your mobility. Keep a controlled pace, without bouncing at the bottom.$t$),
  ('4b637ec8-acb6-4792-baa3-932ddc1780ae', $t$Press militar$t$, $t$Military press$t$,
   $t$Coloca-te de pé com os pés aproximadamente à largura dos ombros e segura um halter em cada mão à altura dos ombros. Mantém os pulsos firmes, os cotovelos ligeiramente à frente do corpo e o abdómen e os glúteos ativos.

A partir de uma posição estável, empurra os halteres na vertical para cima enquanto estendes os cotovelos. Deixa as mãos aproximarem-se de forma natural na parte de cima, sem necessidade de as juntar completamente. Mantém o tronco estável e evita arquear demasiado a zona lombar.

Desce os halteres de forma controlada até à altura dos ombros, mantendo o controlo durante toda a fase excêntrica. Repete sem usar impulso das pernas nem balançar o tronco.$t$,
   $t$Stand with your feet about shoulder-width apart and hold a dumbbell in each hand at shoulder height. Keep your wrists firm, your elbows slightly in front of your body and your abs and glutes engaged.

From a stable position, push the dumbbells straight up while extending your elbows. Let your hands come closer together naturally at the top, without having to touch. Keep your torso stable and avoid arching your lower back too much.

Lower the dumbbells under control to shoulder height, keeping control throughout the eccentric phase. Repeat without using momentum from your legs or swinging your torso.$t$,
   $t$Arquear demasiado a zona lombar.
Usar demasiado peso.
Afastar demasiado os cotovelos.
Elevar os ombros em direção às orelhas.
Fazer o movimento com impulso.
Bloquear completamente os cotovelos.
Não controlar a fase de descida.$t$,
   $t$Arching the lower back too much.
Using too much weight.
Moving the elbows too far apart.
Raising the shoulders towards the ears.
Using momentum.
Fully locking the elbows.
Not controlling the lowering phase.$t$,
   $t$Respiração:
Inspira durante a descida dos halteres e expira enquanto os empurras para cima.
Objetivo:
Desenvolver força e massa muscular nos ombros, especialmente no deltoide anterior e lateral, com participação dos tríceps.$t$,
   $t$Breathing:
Breathe in as you lower the dumbbells and breathe out as you push them up.
Goal:
Develop strength and muscle mass in the shoulders, especially the front and side delts, with help from the triceps.$t$),
  ('da2cd4c7-1eca-496f-b544-f8bb9cb9ed5b', $t$Press militar na máquina$t$, $t$Machine shoulder press$t$,
   $t$Ajusta o assento para que as pegas fiquem aproximadamente à altura dos ombros. Senta-te com as costas e a cabeça apoiadas no encosto e mantém os pés bem apoiados no chão.

Segura as pegas um pouco mais afastadas do que os ombros. Antes de começar, estabiliza as omoplatas e mantém o abdómen ativo.

Empurra as pegas para cima de forma controlada, estendendo os cotovelos sem os bloquear de forma brusca. Leva o movimento até uma posição confortável, mantendo o controlo.

Desce lentamente até os cotovelos ficarem aproximadamente à altura dos ombros ou ligeiramente abaixo, de acordo com a mobilidade individual.

Mantém uma trajetória estável, evita dar impulso com o tronco e controla sobretudo a fase excêntrica.$t$,
   $t$Adjust the seat so the handles are roughly at shoulder height. Sit with your back and head against the pad and keep your feet flat on the floor.

Hold the handles slightly wider than your shoulders. Before you start, stabilise your shoulder blades and keep your abs engaged.

Push the handles up under control, extending your elbows without locking them abruptly. Take the movement to a comfortable position while keeping control.

Lower slowly until your elbows are roughly at shoulder height or slightly below, depending on your individual mobility.

Keep a stable path, avoid using momentum from your torso and focus on controlling the eccentric phase.$t$,
   $t$• Usar demasiado peso e perder o controlo do movimento.
• Afastar demasiado os cotovelos do corpo.
• Arquear demasiado a zona lombar.
• Elevar os ombros em direção às orelhas durante o empurrão.
• Bloquear os cotovelos de forma agressiva no final.
• Encurtar demasiado o percurso.
• Fazer ressalto ou deixar cair o peso durante a fase de descida.
• Descolar as costas do encosto para completar as repetições.$t$,
   $t$• Using too much weight and losing control of the movement.
• Moving the elbows too far away from the body.
• Arching the lower back too much.
• Raising the shoulders towards the ears during the push.
• Locking the elbows aggressively at the end.
• Shortening the range too much.
• Bouncing or letting the weight drop during the lowering phase.
• Lifting the back off the pad to finish the reps.$t$,
   $t$Respiração:
Inspira durante a fase de descida, enquanto baixas as pegas de forma controlada.
Expira durante a fase de empurrar, ao levar as pegas para cima.$t$,
   $t$Breathing:
Breathe in during the lowering phase, as you bring the handles down under control.
Breathe out during the pushing phase, as you move the handles up.$t$),
  ('fdf9951a-70bb-42f7-a92c-9b24ec4887f5', $t$Ponte de glúteos$t$, $t$Glute bridge$t$,
   $t$Deita-te de barriga para cima com os joelhos fletidos e os pés apoiados no chão, aproximadamente à largura das ancas. Mantém os braços ao lado do corpo e o abdómen ativado. Empurra o chão com os pés e eleva a anca de forma controlada até o tronco ficar alinhado com as coxas. Contrai bem os glúteos na posição superior sem arquear demasiado a zona lombar. Desce lentamente até à posição inicial. Mantém os joelhos alinhados com os pés durante todo o movimento.$t$,
   $t$Lie on your back with your knees bent and your feet flat on the floor, about hip-width apart. Keep your arms by your sides and your abs engaged. Push the floor with your feet and raise your hips under control until your torso is in line with your thighs. Squeeze your glutes firmly at the top without arching your lower back too much. Lower slowly to the starting position. Keep your knees in line with your feet throughout the movement.$t$,
   $t$Elevar a bacia usando principalmente a zona lombar, suster a respiração, fazer uma contração abdominal excessiva, empurrar com os pés de forma desigual, deixar os joelhos ir para dentro ou fazer o movimento demasiado depressa.$t$,
   $t$Raising the pelvis mainly with the lower back, holding your breath, contracting the abs too hard, pushing unevenly with the feet, letting the knees move inward or performing the movement too fast.$t$,
   $t$Pós-parto: Se surgir dor, aumento da perda de sangue, sensação de pressão ou peso pélvico, perda de urina, dor na cicatriz ou sensação de abaulamento na zona abdominal, parar o exercício e avaliar a situação antes de continuar.$t$,
   $t$Postpartum: If you notice pain, increased bleeding, a feeling of pelvic pressure or heaviness, urine leakage, pain in the scar or a bulging sensation in the abdominal area, stop the exercise and assess the situation before continuing.$t$),
  ('ec1ab305-ff1b-4156-b862-a9dc98297c81', $t$Remada com banda elástica$t$, $t$Resistance band row$t$,
   $t$POSIÇÃO INICIAL:

- Colocar-se sentado ou de pé, mantendo uma postura neutra da coluna vertebral.

- Segurar a banda elástica com as duas mãos, garantindo uma tensão inicial adequada.

- Manter os braços estendidos, os ombros afastados das orelhas e o abdómen ativado.

- Estabilizar a bacia e manter o tronco firme.

EXECUÇÃO:

- Iniciar o movimento com uma retração controlada das omoplatas.

- Fletir os cotovelos, levando as mãos em direção à zona abdominal.

- Manter os cotovelos junto ao corpo durante todo o percurso.

- Chegar à contração máxima da musculatura dorsal sem compensações lombares.

- Manter brevemente a contração muscular.

- Regressar lentamente à posição inicial, controlando a tensão da banda.$t$,
   $t$STARTING POSITION:

- Sit or stand, keeping a neutral spine.

- Hold the resistance band with both hands, making sure it has enough starting tension.

- Keep your arms extended, your shoulders away from your ears and your abs engaged.

- Stabilise your pelvis and keep your torso firm.

EXECUTION:

- Start the movement with a controlled retraction of your shoulder blades.

- Bend your elbows, bringing your hands towards your abdomen.

- Keep your elbows close to your body throughout the whole path.

- Reach maximum contraction of the back muscles without compensating with your lower back.

- Hold the muscle contraction briefly.

- Return slowly to the starting position, controlling the tension of the band.$t$,
   $t$- Flexão excessiva do tronco: usar o balanço do corpo para ganhar impulso em vez de manter a estabilidade do core.

- Elevação dos ombros: ativar demasiado o trapézio superior durante a puxada.

- Hiperextensão lombar: arquear a zona lombar para compensar uma resistência excessiva.

- Flexão incorreta dos pulsos: perder o alinhamento natural das articulações durante o movimento.

- Puxada demasiado rápida: fazer o movimento sem controlo das fases concêntrica e excêntrica.

- Amplitude de movimento insuficiente: não completar corretamente a retração das omoplatas.

- Resistência inadequada: usar uma banda demasiado exigente que comprometa a técnica.

- Perda de tensão: deixar a banda ficar completamente solta durante o percurso.$t$,
   $t$- Bending the torso too much: swinging the body to gain momentum instead of keeping the core stable.

- Raising the shoulders: over-activating the upper traps during the pull.

- Lower back hyperextension: arching the lower back to make up for too much resistance.

- Bending the wrists incorrectly: losing the natural alignment of the joints during the movement.

- Pulling too fast: performing the movement without controlling the concentric and eccentric phases.

- Not enough range of motion: not fully completing the shoulder blade retraction.

- Unsuitable resistance: using a band that is too hard and compromises technique.

- Loss of tension: letting the band go completely slack during the movement.$t$,
   $t$RESPIRAÇÃO:

Expirar durante a fase concêntrica (puxada).
Inspirar durante a fase excêntrica (regresso).

OBJETIVO MUSCULAR:

Principal: grande dorsal.
Secundários: romboides, trapézio médio e inferior.
Sinergistas: bíceps braquial, braquial e braquiorradial.$t$,
   $t$BREATHING:

Breathe out during the concentric phase (pull).
Breathe in during the eccentric phase (return).

TARGET MUSCLES:

Main: latissimus dorsi.
Secondary: rhomboids, middle and lower trapezius.
Synergists: biceps brachii, brachialis and brachioradialis.$t$),
  ('b1c3a7be-f4eb-4658-98ec-cbe0d2f12abd', $t$Remada sentada com barra V$t$, $t$Seated cable row (V-bar)$t$,
   $t$Senta-te de frente para a polia baixa com os pés apoiados na plataforma e os joelhos ligeiramente fletidos. Segura a barra V com as duas mãos e adota uma posição estável, mantendo as costas neutras e o peito ligeiramente elevado. A partir de uma posição com os braços estendidos, inicia o movimento levando os ombros para trás e depois fletindo os cotovelos para aproximar a barra da zona baixa do abdómen. Mantém os cotovelos junto ao corpo e evita balançar o tronco. Faz uma breve pausa no final do movimento, contraindo a musculatura das costas, e regressa lentamente à posição inicial até conseguires um bom alongamento.$t$,
   $t$Sit facing the low pulley with your feet on the platform and your knees slightly bent. Hold the V-bar with both hands and take a stable position, keeping your back neutral and your chest slightly up. From a position with your arms extended, start the movement by bringing your shoulders back and then bending your elbows to bring the bar towards your lower abdomen. Keep your elbows close to your body and avoid swinging your torso. Pause briefly at the end of the movement, squeezing your back muscles, and return slowly to the starting position until you get a good stretch.$t$,
   $t$• Balançar demasiado o tronco.
• Usar demasiado peso.
• Arredondar a zona lombar.
• Elevar os ombros durante a puxada.
• Afastar demasiado os cotovelos do corpo.
• Encurtar o percurso.
• Soltar o peso depressa durante o regresso.
• Usar principalmente os braços em vez de iniciar o movimento com as costas.$t$,
   $t$• Swinging the torso too much.
• Using too much weight.
• Rounding the lower back.
• Raising the shoulders during the pull.
• Moving the elbows too far away from the body.
• Shortening the range.
• Releasing the weight quickly on the way back.
• Using mainly the arms instead of starting the movement with the back.$t$,
   $t$Respiração:
Inspirar durante a extensão dos braços · Expirar durante a puxada em direção ao corpo$t$,
   $t$Breathing:
Breathe in as you extend your arms · Breathe out as you pull towards your body$t$),
  ('095e523d-c1fa-45c9-9cb2-8237a9ebd69f', $t$Remada sentada na máquina$t$, $t$Seated machine row$t$,
   $t$Ajusta o assento e o apoio do peito para que a posição inicial seja confortável e estável. Segura as pegas com firmeza e mantém o peito apoiado, as costas neutras e os ombros afastados das orelhas.

Inicia o movimento levando os cotovelos para trás e ligeiramente na direção do corpo, concentrando-te em aproximar as omoplatas sem elevar os ombros. Leva as pegas em direção ao tronco de forma controlada, faz uma breve pausa na posição de contração máxima e volta lentamente à posição inicial.
Mantém o tronco estável durante toda a repetição e evita usar impulso para mover a carga.$t$,
   $t$Adjust the seat and chest pad so the starting position is comfortable and stable. Hold the handles with a firm grip and keep your chest supported, your back neutral and your shoulders away from your ears.

Start the movement by bringing your elbows back and slightly towards your body, focusing on squeezing your shoulder blades together without raising your shoulders. Bring the handles towards your torso under control, pause briefly at maximum contraction and return slowly to the starting position.
Keep your torso stable throughout the rep and avoid using momentum to move the weight.$t$,
   $t$Usar o impulso do tronco para mover mais peso.
Elevar os ombros durante a puxada.
Arredondar demasiado as costas.
Levar os cotovelos demasiado abertos.
Encurtar o percurso para levantar mais carga.
Soltar a carga de forma brusca na fase excêntrica.
Dar prioridade ao peso usado em vez do controlo e da contração muscular.$t$,
   $t$Using momentum from the torso to move more weight.
Raising the shoulders during the pull.
Rounding the back too much.
Opening the elbows too wide.
Shortening the range to lift more weight.
Releasing the weight abruptly in the eccentric phase.
Putting the weight used before control and muscle contraction.$t$,
   $t$Respiração:
Inspira durante a fase de regresso, enquanto estendes os braços de forma controlada.
Expira enquanto puxas e levas os cotovelos para trás, coincidindo com a fase de maior esforço.
Mantém o abdómen ligeiramente ativo e evita suster a respiração durante as repetições.$t$,
   $t$Breathing:
Breathe in during the return phase, as you extend your arms under control.
Breathe out as you pull and bring your elbows back, matching the phase of greatest effort.
Keep your abs slightly engaged and avoid holding your breath during the reps.$t$),
  ('1d39ddfa-88fb-45de-9694-174236e3fd04', $t$Remada unilateral com apoio$t$, $t$Single-arm supported dumbbell row$t$,
   $t$Apoia uma mão e o joelho do mesmo lado num banco, mantendo a coluna neutra e o abdómen ativado. Com a mão livre, segura o halter com o braço estendido em direção ao chão. Inicia o movimento levando o cotovelo para trás e ligeiramente para cima, mantendo-o perto do tronco. Contrai a musculatura das costas no ponto máximo do movimento, evitando rodar o tronco. Baixa o halter de forma lenta e controlada até estenderes o braço. Completa as repetições de um lado antes de mudares para o outro. Mantém o pescoço alinhado com a coluna durante todo o exercício.$t$,
   $t$Rest one hand and the knee of the same side on a bench, keeping your spine neutral and your abs engaged. With your free hand, hold the dumbbell with your arm extended towards the floor. Start the movement by bringing your elbow back and slightly up, keeping it close to your torso. Squeeze your back muscles at the top of the movement, avoiding rotating your torso. Lower the dumbbell slowly and under control until your arm is extended. Complete the reps on one side before switching to the other. Keep your neck in line with your spine throughout the exercise.$t$,
   $t$Rodar ou inclinar demasiado o tronco.
Elevar o ombro em direção à orelha.
Usar impulso ou balanço para levantar o halter.
Puxar principalmente com o bíceps em vez de conduzir o movimento com o cotovelo.
Perder a posição neutra da coluna.
Deixar cair o halter depressa durante a fase de descida.
Usar demasiado peso e perder a técnica correta.$t$,
   $t$Rotating or leaning the torso too much.
Raising the shoulder towards the ear.
Using momentum or swinging to lift the dumbbell.
Pulling mainly with the biceps instead of leading the movement with the elbow.
Losing the neutral position of the spine.
Letting the dumbbell drop quickly during the lowering phase.
Using too much weight and losing correct technique.$t$,
   $t$Respiração: Inspira durante a fase de descida do halter e expira enquanto puxas, levando o cotovelo para trás.$t$,
   $t$Breathing: Breathe in as you lower the dumbbell and breathe out as you pull, bringing your elbow back.$t$),
  ('0bddc119-84e4-4f4c-a906-7cbb7148c6d2', $t$Remada unilateral na polia alta$t$, $t$Single-arm high cable row$t$,
   $t$Coloca um banco em frente à polia alta e adota uma posição estável com um joelho e a mão contrária apoiados no banco. Segura a pega com a mão de trabalho e começa com o braço estendido, mantendo o ombro controlado.

Inicia o movimento levando o cotovelo para baixo e ligeiramente para trás, aproximando-o do lado do corpo. Concentra-te em fazer o movimento a partir das costas, evitando puxar apenas com o braço.

Leva a pega em direção à zona lateral do tronco sem rodar demasiado o tronco. Faz uma breve contração e volta lentamente à posição inicial, deixando o dorsal alongar sob controlo.$t$,
   $t$Place a bench in front of the high pulley and take a stable position with one knee and the opposite hand resting on the bench. Hold the handle with your working hand and start with your arm extended, keeping your shoulder under control.

Start the movement by bringing your elbow down and slightly back, close to the side of your body. Focus on moving from your back, avoiding pulling only with your arm.

Bring the handle towards the side of your torso without rotating your torso too much. Squeeze briefly and return slowly to the starting position, letting your lat lengthen under control.$t$,
   $t$Puxar a pega apenas com o bíceps.
Encolher o ombro em direção à orelha.
Rodar demasiado o tronco para completar a repetição.
Usar impulso ou movimentos bruscos.
Levar o cotovelo demasiado para trás.
Usar uma carga que impeça controlar a fase excêntrica.
Perder a estabilidade no banco.
Reduzir demasiado a amplitude de movimento.$t$,
   $t$Pulling the handle only with the biceps.
Shrugging the shoulder towards the ear.
Rotating the torso too much to finish the rep.
Using momentum or jerky movements.
Taking the elbow too far back.
Using so much weight that you can't control the eccentric phase.
Losing stability on the bench.
Shortening the range of motion too much.$t$,
   $t$Respiração:
Inspirar: durante o regresso controlado do braço para cima.
Expirar: durante a puxada, ao levar o cotovelo para baixo.$t$,
   $t$Breathing:
Breathe in: during the controlled return of the arm upward.
Breathe out: during the pull, as you bring your elbow down.$t$),
  ('38e3890b-0e48-47d9-8009-447fac5971ba', $t$Respiração diafragmática$t$, $t$Diaphragmatic breathing$t$,
   $t$1- Deitada de barriga para cima com os joelhos fletidos (põe uma almofada debaixo da cabeça se ficares mais confortável).

2- Coloca uma mão no peito e a outra na parte superior do abdómen (longe da cicatriz).
-Inspira pelo nariz: Sente como a mão do abdómen se eleva suavemente, enquanto a do peito quase não se mexe. (Não forces a zona da ferida.)
-Expira pela boca lentamente: Deixa o abdómen descer de forma natural, como se um balão estivesse a esvaziar.$t$,
   $t$1- Lie on your back with your knees bent (place a cushion under your head if it is more comfortable).

2- Place one hand on your chest and the other on your upper abdomen (away from the scar).
-Breathe in through your nose: Feel the hand on your abdomen rise gently, while the one on your chest barely moves. (Don't strain the wound area.)
-Breathe out slowly through your mouth: Let your abdomen go down naturally, like a balloon deflating.$t$,
   null,
   null,
   $t$Este exercício tão simples ajuda a reativar o teu abdómen sem puxar os pontos da cesariana e melhora a circulação para uma melhor cicatrização.$t$,
   $t$This very simple exercise helps reactivate your abdomen without pulling on the C-section stitches and improves circulation for better healing.$t$),
  ('ddec911a-c6fe-48a7-aa9d-2f23b722a244', $t$Respiração e coordenação do soalho pélvico$t$, $t$Pelvic floor breathing and coordination$t$,
   $t$- Deita-te de barriga para cima.

- Dobra os joelhos e apoia os pés.

- Relaxa a barriga, os glúteos e as pernas.

- Ao inspirar pelo nariz: relaxa o soalho pélvico, imaginando que se abre e desce suavemente.

- Ao soltar o ar pela boca: contrai suavemente o soalho pélvico, como se quisesses conter a vontade de urinar ou de libertar gases.

- Mantém a contração suave, sem apertar os glúteos nem suster a respiração.

- Ao voltar a inspirar, relaxa completamente.

- Repete lentamente, sem fazer força.$t$,
   $t$- Lie on your back.

- Bend your knees and place your feet flat.

- Relax your belly, glutes and legs.

- As you breathe in through your nose: relax your pelvic floor, imagining it gently opening and lowering.

- As you breathe out through your mouth: gently contract your pelvic floor, as if you wanted to hold in urine or gas.

- Keep the contraction gentle, without squeezing your glutes or holding your breath.

- As you breathe in again, relax completely.

- Repeat slowly, without straining.$t$,
   null,
   null,
   null,
   null),
  ('83184c5f-ab0a-4256-bf72-ab289e34e5a7', $t$Nordic curl invertido$t$, $t$Reverse Nordic curl$t$,
   null,
   null,
   null,
   null,
   null,
   null),
  ('6e0d3d4e-af59-4f8b-b834-4b04fd6a152b', $t$Rotação externa do ombro na polia, de pé$t$, $t$Standing cable external rotation$t$,
   $t$De pé, com o cotovelo junto ao corpo e fletido a 90º, segura a polia baixa com o braço a cruzar o tronco. Roda o antebraço para fora, afastando a mão do corpo e mantendo o cotovelo fixo junto às costelas. Volta de forma controlada.$t$,
   $t$Stand with your elbow close to your body and bent at 90º, and hold the low pulley with your arm across your torso. Rotate your forearm outward, moving your hand away from your body while keeping your elbow fixed against your ribs. Return under control.$t$,
   $t$Afastar o cotovelo do corpo durante o movimento. Usar o ombro ou o tronco para criar o movimento em vez da coifa dos rotadores. Usar demasiado peso.$t$,
   $t$Moving the elbow away from the body during the movement. Using the shoulder or torso to create the movement instead of the rotator cuff. Using too much weight.$t$,
   $t$Usa um peso leve: este exercício é de ativação/saúde do ombro, não de força máxima. Mantém o cotovelo junto ao corpo como um "ponto fixo" durante todo o percurso.$t$,
   $t$Use a light weight: this exercise is for shoulder activation/health, not maximum strength. Keep your elbow close to your body as a "fixed point" throughout the whole range.$t$),
  ('811ef9c2-d7a5-4363-bf99-78160ccd9144', $t$Agachamento com barra$t$, $t$Barbell squat$t$,
   $t$Coloca a barra de forma estável sobre a parte superior das costas e posiciona os pés aproximadamente à largura dos ombros, com as pontas ligeiramente para fora.

Mantém o peito aberto, a coluna neutra e o core ativado durante todo o movimento. Antes de iniciar cada repetição, faz uma inspiração profunda e cria pressão abdominal.

Desce de forma controlada, fletindo ao mesmo tempo a anca e os joelhos. Mantém os joelhos alinhados com a direção dos pés e os pés completamente apoiados no chão.

Vai até à profundidade máxima que consigas controlar mantendo uma técnica sólida. Idealmente, a anca pode descer abaixo da linha dos joelhos se a tua mobilidade e o teu controlo o permitirem.

A partir da posição inferior, empurra o chão com força e estende as ancas e os joelhos de forma coordenada até voltares à posição inicial.

Prioridade: controlo, estabilidade, amplitude de movimento e técnica antes de aumentar a carga.$t$,
   $t$Place the bar stably on your upper back and set your feet about shoulder-width apart, with your toes pointing slightly outward.

Keep your chest open, your spine neutral and your core engaged throughout the movement. Before starting each rep, take a deep breath and create abdominal pressure.

Lower under control, bending your hips and knees at the same time. Keep your knees in line with the direction of your feet and your feet flat on the floor.

Go as deep as you can control while keeping solid technique. Ideally, your hips can go below knee level if your mobility and control allow it.

From the bottom position, push the floor hard and extend your hips and knees together until you return to the starting position.

Priority: control, stability, range of motion and technique before increasing the weight.$t$,
   $t$Arredondar demasiado as costas.
Deixar os joelhos ir para dentro.
Levantar os calcanhares do chão.
Usar demasiado peso.
Descer ou subir demasiado depressa.
Perder a tensão do abdómen.
Inclinar demasiado o tronco para a frente.
Perder o controlo durante a descida.$t$,
   $t$Rounding the back too much.
Letting the knees move inward.
Lifting the heels off the floor.
Using too much weight.
Going down or up too fast.
Losing abdominal tension.
Leaning the torso too far forward.
Losing control on the way down.$t$,
   $t$Respiração:
Inspira profundamente antes de iniciar a descida e mantém o abdómen firme. Expira enquanto empurras para voltar à posição inicial.
Objetivo:
Desenvolver força e massa muscular principalmente nos quadríceps e glúteos, além de melhorar a estabilidade, a coordenação e a força geral da parte inferior do corpo.$t$,
   $t$Breathing:
Breathe in deeply before you start going down and keep your abs firm. Breathe out as you push back to the starting position.
Goal:
Develop strength and muscle mass mainly in the quads and glutes, as well as improving stability, coordination and overall lower-body strength.$t$),
  ('2eb20c4f-c4ad-4b79-84f8-48d0b055726d', $t$Agachamento com o peso do corpo$t$, $t$Bodyweight squat$t$,
   $t$Coloca os pés aproximadamente à largura dos ombros, com as pontas ligeiramente viradas para fora. Mantém o peito aberto, as costas neutras e o abdómen ativado. Inicia o movimento levando a anca para trás enquanto fletes os joelhos. Desce de forma controlada até uma profundidade confortável, mantendo os joelhos alinhados com os pés. Empurra o chão com os pés e estende as ancas e os joelhos para voltar à posição inicial.$t$,
   $t$Place your feet about shoulder-width apart, with your toes pointing slightly outward. Keep your chest open, your back neutral and your abs engaged. Start the movement by pushing your hips back while bending your knees. Lower under control to a comfortable depth, keeping your knees in line with your feet. Push the floor with your feet and extend your hips and knees to return to the starting position.$t$,
   $t$Deixar os joelhos cair para dentro, levantar os calcanhares, perder a posição neutra das costas, baixar sem controlo ou usar impulso para subir.$t$,
   $t$Letting the knees cave inward, lifting the heels, losing the neutral position of the back, lowering without control or using momentum to come up.$t$,
   $t$Inspira profundamente pelo nariz durante a fase de descida, expandindo o abdómen e mantendo o tronco estável. Expira de forma controlada pela boca enquanto empurras o chão e voltas à posição inicial.$t$,
   $t$Breathe in deeply through your nose during the lowering phase, expanding your abdomen and keeping your torso stable. Breathe out under control through your mouth as you push the floor and return to the starting position.$t$),
  ('df86b8de-02ab-4fa0-8121-bc45ae5346e0', $t$Agachamento com cadeira ou caixa$t$, $t$Chair or box squat$t$,
   $t$POSIÇÃO INICIAL:

- Coloca-te de pé em frente a uma caixa ou a um banco estável.
Afasta os pés aproximadamente à largura dos ombros.
Mantém as pontas dos pés ligeiramente viradas para fora.
Ativa o core e mantém a coluna em posição neutra.

- Inicia o movimento levando a anca para trás e fletindo os joelhos.

- Desce de forma controlada até tocares suavemente na caixa.

- Evita deixar cair todo o peso do corpo sobre a superfície.

- Mantém o abdómen ativo e os joelhos alinhados com os pés.

- Empurra o chão com os dois pés e estende as ancas e os joelhos para regressar à posição inicial.$t$,
   $t$STARTING POSITION:

- Stand in front of a stable box or bench.
Place your feet about shoulder-width apart.
Keep your toes pointing slightly outward.
Engage your core and keep your spine neutral.

- Start the movement by pushing your hips back and bending your knees.

- Lower under control until you gently touch the box.

- Avoid dropping your whole body weight onto the surface.

- Keep your abs engaged and your knees in line with your feet.

- Push the floor with both feet and extend your hips and knees to return to the starting position.$t$,
   $t$- Deixar-se cair de forma brusca sobre a caixa.
Perder o alinhamento dos joelhos para dentro.
Levantar os calcanhares durante a descida.
Arredondar demasiado as costas.
Inclinar demasiado o tronco para a frente.
Usar uma altura de caixa inadequada.
Fazer o movimento demasiado depressa e sem controlo.
Não manter a ativação do core.$t$,
   $t$- Dropping abruptly onto the box.
Letting the knees lose their alignment and move inward.
Lifting the heels on the way down.
Rounding the back too much.
Leaning the torso too far forward.
Using a box of the wrong height.
Performing the movement too fast and without control.
Not keeping the core engaged.$t$,
   $t$RESPIRAÇÃO:
Inspira durante a descida.
Expira durante a fase de subida.$t$,
   $t$BREATHING:
Breathe in on the way down.
Breathe out on the way up.$t$),
  ('ba135bd3-7785-43f5-bd56-e200c09e408a', $t$Agachamento na máquina hack$t$, $t$Hack squat machine$t$,
   $t$Coloca-te na máquina com os ombros por baixo das almofadas e os pés afastados à largura dos ombros na plataforma. Desce fletindo os joelhos até formares um ângulo de aproximadamente 90º e empurra de volta à posição inicial.$t$,
   $t$Get into the machine with your shoulders under the pads and your feet shoulder-width apart on the platform. Lower by bending your knees until they form an angle of about 90º, then push back to the starting position.$t$,
   $t$Descolar os calcanhares da plataforma. Descer demasiado depressa e sem controlo. Não alinhar os joelhos com a ponta dos pés.$t$,
   $t$Lifting the heels off the platform. Lowering too fast without control. Not lining up the knees with the toes.$t$,
   $t$Ajusta a posição dos pés (mais à frente ou mais atrás) conforme o que quiseres enfatizar mais, quadríceps ou glúteo. Controla a descida 2-3 segundos.$t$,
   $t$Adjust your foot position (further forward or back) depending on what you want to emphasise more, quads or glutes. Control the way down for 2-3 seconds.$t$),
  ('f9871dcb-2855-41b7-bdab-c988dbd82af0', $t$Agachamento frontal$t$, $t$Front squat$t$,
   $t$Barra apoiada na parte da frente dos ombros$t$,
   $t$Barbell resting on the front of the shoulders$t$,
   null,
   null,
   null,
   null),
  ('ccb85377-de8e-40c0-9524-ba1421715bf4', $t$Agachamento goblet com pés juntos$t$, $t$Narrow-stance goblet squat$t$,
   $t$Coloca-te de pé com os pés juntos ou ligeiramente afastados, mantendo uma postura estável. Segura um halter ou um kettlebell à frente do peito com as duas mãos e mantém os cotovelos junto ao corpo.

Ativa o core e mantém a coluna em posição neutra. Inicia o movimento fletindo ao mesmo tempo as ancas e os joelhos, descendo de forma controlada.

Mantém o peso centrado sobre o pé e os joelhos alinhados com a direção dos pés. Desce até à amplitude de movimento que te permita manter uma técnica correta sem perder a estabilidade.

A partir da posição inferior, empurra o chão com toda a superfície do pé e estende os joelhos e as ancas para regressar à posição inicial.

Mantém a carga junto ao peito durante todo o movimento e evita usar impulso.$t$,
   $t$Stand with your feet together or slightly apart, keeping a stable posture. Hold a dumbbell or kettlebell in front of your chest with both hands and keep your elbows close to your body.

Engage your core and keep your spine neutral. Start the movement by bending your hips and knees at the same time, lowering under control.

Keep your weight centred over your feet and your knees in line with the direction of your feet. Lower to the range of motion that lets you keep correct technique without losing stability.

From the bottom position, push the floor with your whole foot and extend your knees and hips to return to the starting position.

Keep the weight close to your chest throughout the movement and avoid using momentum.$t$,
   $t$• Afastar demasiado os pés durante o movimento.
• Levantar os calcanhares do chão.
• Deixar os joelhos ir para dentro.
• Inclinar demasiado o tronco para a frente.
• Perder a posição neutra da coluna.
• Afastar a carga do peito.
• Fazer a descida demasiado depressa.
• Usar uma carga que comprometa a técnica.$t$,
   $t$• Moving the feet too far apart during the movement.
• Lifting the heels off the floor.
• Letting the knees move inward.
• Leaning the torso too far forward.
• Losing the neutral position of the spine.
• Moving the weight away from the chest.
• Lowering too fast.
• Using a weight that compromises technique.$t$,
   $t$Respiração:
Inspira durante a descida e expira de forma controlada durante a subida, sobretudo ao passar o ponto de maior dificuldade. Mantém o core ativo e evita suster a respiração durante mais tempo do que o necessário.$t$,
   $t$Breathing:
Breathe in on the way down and breathe out under control on the way up, especially as you pass the hardest point. Keep your core engaged and avoid holding your breath for longer than necessary.$t$),
  ('aaffdf00-30d5-488f-b9e1-7b97b4ea8dd5', $t$Agachamento goblet convencional$t$, $t$Conventional goblet squat$t$,
   $t$1. Coloca-te de pé com os pés aproximadamente à largura dos ombros e as pontas ligeiramente viradas para fora.

2. Segura um halter ou um kettlebell na vertical à frente do peito, mantendo os cotovelos a apontar para o chão.

3. Ativa o core, mantém o peito aberto e adota uma posição neutra da coluna.

4. Inicia o movimento levando a anca para trás e fletindo os joelhos ao mesmo tempo.

5. Desce de forma controlada até uma profundidade em que consigas manter um alinhamento correto da coluna e uma boa estabilidade dos pés.

6. Mantém os joelhos alinhados com a direção dos pés e evita que caiam para dentro.

7. A partir da posição inferior, empurra o chão com firmeza com toda a superfície do pé e estende as ancas e os joelhos para regressar à posição inicial.

8. Mantém a carga junto ao peito durante todo o movimento e evita usar o peso para ganhar impulso.$t$,
   $t$1. Stand with your feet about shoulder-width apart and your toes pointing slightly outward.

2. Hold a dumbbell or kettlebell vertically in front of your chest, keeping your elbows pointing towards the floor.

3. Engage your core, keep your chest open and your spine neutral.

4. Start the movement by pushing your hips back and bending your knees at the same time.

5. Lower under control to a depth where you can keep your spine correctly aligned and your feet stable.

6. Keep your knees in line with the direction of your feet and don't let them cave inward.

7. From the bottom position, push the floor firmly with your whole foot and extend your hips and knees to return to the starting position.

8. Keep the weight close to your chest throughout the movement and avoid using it to gain momentum.$t$,
   $t$• Levantar os calcanhares do chão durante a descida.
• Deixar os joelhos cair para dentro.
• Perder a posição neutra da coluna.
• Inclinar demasiado o tronco para a frente.
• Afastar a carga do peito.
• Descer para além da profundidade que permite manter uma técnica sólida.
• Deslocar demasiado o peso para as pontas dos pés.
• Fazer o movimento com demasiada velocidade e perder o controlo.$t$,
   $t$• Lifting the heels off the floor on the way down.
• Letting the knees cave inward.
• Losing the neutral position of the spine.
• Leaning the torso too far forward.
• Moving the weight away from the chest.
• Going deeper than solid technique allows.
• Shifting the weight too much towards the toes.
• Performing the movement too fast and losing control.$t$,
   $t$Respiração:
Inspira e cria tensão abdominal antes de iniciar a descida.
Mantém a pressão durante a fase excêntrica.
Expira progressivamente enquanto passas a parte mais exigente da subida.$t$,
   $t$Breathing:
Breathe in and create abdominal tension before you start going down.
Keep the pressure during the eccentric phase.
Breathe out gradually as you pass the hardest part of the way up.$t$),
  ('0b23815d-c686-4b36-9b14-bb6d6c476b9c', $t$Subidas ao banco (step-ups)$t$, $t$Step-ups$t$,
   $t$Segura um halter em cada mão. Sobe para o banco apoiando o pé todo, empurrando principalmente com a perna que está em cima, até ficares de pé no banco. Baixa de forma controlada e repete alternando ou completando um lado antes de trocar.$t$,
   $t$Hold a dumbbell in each hand. Step onto the bench with your whole foot, pushing mainly with the leg that is on top, until you are standing on the bench. Lower under control and repeat, alternating legs or completing one side before switching.$t$,
   $t$Dar impulso com a perna de baixo em vez da perna de cima. Usar um banco demasiado alto que comprometa a técnica. Não apoiar o pé todo no banco.$t$,
   $t$Pushing off with the bottom leg instead of the top one. Using a bench that is too high and compromises technique. Not placing the whole foot on the bench.$t$,
   $t$Escolhe uma altura de banco em que o joelho não passe muito dos 90º ao subir. Mantém o tronco direito durante todo o movimento.$t$,
   $t$Choose a bench height where your knee doesn't go much beyond 90º as you step up. Keep your torso upright throughout the movement.$t$),
  ('ef5cb3fc-149e-488b-85bf-bfdc4e6a96c6', $t$Superman$t$, $t$Superman$t$,
   $t$Deita-te de barriga para baixo no chão com as pernas completamente estendidas e os braços estendidos para a frente. Mantém a cabeça em posição neutra e o abdómen contraído. Eleva ao mesmo tempo os braços, o peito e as pernas alguns centímetros do chão, fazendo uma extensão controlada das costas. Mantém a posição durante 1–2 segundos e volta lentamente à posição inicial. Faz todo o movimento de forma controlada e sem usar impulso.$t$,
   $t$Lie face down on the floor with your legs fully extended and your arms extended in front of you. Keep your head neutral and your abs contracted. Raise your arms, chest and legs a few centimetres off the floor at the same time, in a controlled back extension. Hold the position for 1–2 seconds and return slowly to the starting position. Perform the whole movement under control and without momentum.$t$,
   $t$Elevar demasiado o peito ou as pernas.
Hiperestender o pescoço olhando para cima.
Fazer o movimento com impulso ou demasiada velocidade.
Perder a tensão abdominal.
Arquear demasiado a zona lombar.
Suster a respiração.
Usar uma amplitude de movimento excessiva.$t$,
   $t$Raising the chest or legs too high.
Hyperextending the neck by looking up.
Using momentum or too much speed.
Losing abdominal tension.
Arching the lower back too much.
Holding your breath.
Using an excessive range of motion.$t$,
   $t$Dá prioridade à técnica e ao controlo, antes da amplitude do movimento. Mantém o abdómen ativo durante toda a execução e evita forçar a zona lombar. Eleva os braços e as pernas de forma suave, mantém a contração e desce lentamente.$t$,
   $t$Put technique and control before range of motion. Keep your abs engaged throughout the exercise and avoid straining your lower back. Raise your arms and legs smoothly, hold the contraction and lower slowly.$t$),
  ('7de2f632-5d71-41c3-9740-33ec1b973260', $t$Encolhimentos de trapézio$t$, $t$Trapezius shrugs$t$,
   $t$De pé, segura um halter em cada mão com os braços estendidos ao lado do corpo. Eleva os ombros em direção às orelhas o mais alto possível, mantém um segundo em cima e baixa de forma controlada.$t$,
   $t$Stand holding a dumbbell in each hand with your arms extended by your sides. Raise your shoulders towards your ears as high as possible, hold for one second at the top and lower under control.$t$,
   $t$Rodar os ombros em vez de fazer um movimento puramente vertical. Usar impulso das pernas ou das costas. Usar demasiado peso e encurtar o percurso.$t$,
   $t$Rolling the shoulders instead of making a purely vertical movement. Using momentum from the legs or back. Using too much weight and shortening the range.$t$,
   $t$Concentra-te na contração em cima, não no peso levantado. Evita rodar os ombros para a frente ou para trás: o movimento é só de subida e descida.$t$,
   $t$Focus on the contraction at the top, not on the weight lifted. Avoid rolling your shoulders forward or backward: the movement is only up and down.$t$),
  ('3233e435-8a2e-4868-aa59-2768f663914c', $t$Afundo (lunge)$t$, $t$Lunge$t$,
   $t$Avança a perna de apoio até encontrares uma posição estável. Mantém o tronco firme, o pé da frente completamente apoiado e o joelho alinhado com a direção dos dedos do pé.

Desce de forma controlada, fletindo principalmente a anca e o joelho da perna da frente. Deixa o joelho avançar de forma natural enquanto manténs o controlo do pé e da bacia. Desce até à amplitude de movimento que consigas controlar sem perder estabilidade.

A partir da posição inferior, empurra com firmeza contra o chão com a perna da frente e estende a anca e o joelho para voltar à posição inicial. Mantém a bacia estável durante todo o movimento e evita dar demasiado impulso com a perna de trás.

Objetivo técnico: desenvolver força unilateral dos membros inferiores, melhorar a estabilidade e criar uma elevada tensão mecânica nos quadríceps e glúteos com um movimento controlado e estável.$t$,
   $t$Step your supporting leg forward until you find a stable position. Keep your torso firm, your front foot flat on the floor and your knee in line with the direction of your toes.

Lower under control, bending mainly the hip and knee of your front leg. Let your knee move forward naturally while you keep control of your foot and pelvis. Lower to the range of motion you can control without losing stability.

From the bottom position, push firmly against the floor with your front leg and extend your hip and knee to return to the starting position. Keep your pelvis stable throughout the movement and avoid pushing too much with your back leg.

Technical goal: develop single-leg lower-body strength, improve stability and create high mechanical tension in the quads and glutes through a controlled, stable movement.$t$,
   $t$Inclinar demasiado o tronco para a frente.
Deixar o joelho ir para dentro.
Colocar o pé da frente demasiado perto ou demasiado longe.
Dar impulso com a perna de trás.
Perder o equilíbrio durante o movimento.
Baixar demasiado depressa.
Não chegar a uma amplitude de movimento adequada.
Perder a estabilidade do pé da frente.$t$,
   $t$Leaning the torso too far forward.
Letting the knee move inward.
Placing the front foot too close or too far.
Pushing off with the back leg.
Losing balance during the movement.
Lowering too fast.
Not reaching an adequate range of motion.
Losing stability in the front foot.$t$,
   $t$Respiração:
Inspira durante a descida, mantendo o abdómen firme e o tronco estável.
Expira enquanto empurras com o pé da frente para voltar à posição inicial.$t$,
   $t$Breathing:
Breathe in on the way down, keeping your abs firm and your torso stable.
Breathe out as you push with your front foot to return to the starting position.$t$),
  ('56fd3197-7e8b-4ca9-8e5b-9a069ae68db0', $t$Afundo para trás (reverse lunge)$t$, $t$Reverse lunge$t$,
   $t$Coloca-te de pé, com os pés afastados à largura das ancas.

Mantém o abdómen ativo e a coluna em posição neutra.
Dá um passo para trás com uma perna, apoiando a parte da frente do pé.

Flete os dois joelhos de forma controlada, descendo até uma profundidade que consigas manter com boa técnica.

Mantém o peso distribuído entre as duas pernas, com o pé da frente bem apoiado.

Empurra contra o chão com a perna da frente para regressar à posição inicial.

Completa as repetições e troca de perna.$t$,
   $t$Stand with your feet hip-width apart.

Keep your abs engaged and your spine neutral.
Step back with one leg, landing on the ball of your foot.

Bend both knees under control, lowering to a depth you can keep with good technique.

Keep your weight distributed between both legs, with your front foot firmly on the floor.

Push against the floor with your front leg to return to the starting position.

Complete the reps and switch legs.$t$,
   $t$Inclinar demasiado o tronco para a frente ou arquear a zona lombar.

Deixar o joelho da frente cair para dentro.
Perder o equilíbrio durante o passo para trás.
Levantar o calcanhar do pé da frente.

Dar um passo demasiado curto ou demasiado longo, dificultando o controlo do movimento.

Descer demasiado depressa e perder o controlo da execução.

Dar demasiado impulso com a perna de trás ao regressar.$t$,
   $t$Leaning the torso too far forward or arching the lower back.

Letting the front knee cave inward.
Losing balance as you step back.
Lifting the heel of the front foot.

Taking a step that is too short or too long, making the movement harder to control.

Lowering too fast and losing control of the exercise.

Pushing too much with the back leg on the way back.$t$,
   $t$Inspiração: inspira pelo nariz enquanto dás o passo para trás e desces de forma controlada.

Expiração: expira durante o empurrão da perna da frente ao regressar à posição inicial.
Mantém o abdómen ativo durante todo o movimento, evitando suster a respiração.$t$,
   $t$Breathing in: breathe in through your nose as you step back and lower under control.

Breathing out: breathe out as you push with your front leg to return to the starting position.
Keep your abs engaged throughout the movement and avoid holding your breath.$t$)
) as t (id, name_pt, name_en, instructions_pt, instructions_en, common_mistakes_pt, common_mistakes_en, tips_pt, tips_en)
where e.id = t.id::uuid;

alter table exercises enable trigger set_updated_at;

-- Recordes: o mesmo de antes (mesma ordem), com o nome do exercício também em português e inglês.
drop function get_records ();

create function get_records ()
returns table (
  id uuid,
  gender text,
  order_index int,
  exercise_name text,
  image_url text,
  weight_kg numeric,
  holder_name text,
  holder_hidden boolean,
  holder_points int,
  exercise_name_pt text,
  exercise_name_en text
)
language sql
stable
security definer
set search_path = public
as $$
  select
    r.id,
    r.gender::text,
    r.order_index,
    e.name,
    e.image_url,
    case when r.holder_client_id is not null then r.weight_kg end,
    case
      when p.id is null or not p.show_in_ranking then null
      else coalesce(
        nullif(btrim(p.ranking_nickname), ''),
        split_part(trim(p.full_name), ' ', 1)
          || case
            when position(' ' in trim(p.full_name)) > 0
              then ' ' || left(regexp_replace(trim(p.full_name), '^.*\s', ''), 1) || '.'
            else ''
          end
      )
    end,
    p.id is not null and not p.show_in_ranking,
    case
      when p.id is not null
        then (select count(*) from workout_completions w where w.client_id = p.id)::int
    end,
    e.name_pt,
    e.name_en
  from exercise_records r
  join exercises e on e.id = r.exercise_id
  left join profiles p on p.id = r.holder_client_id
  where auth.uid () is not null
  order by r.gender, r.order_index, e.name;
$$;

revoke all on function get_records () from public, anon;
grant execute on function get_records () to authenticated;
