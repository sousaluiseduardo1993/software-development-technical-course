# Estruturas de decisão

> Registro da atividade acadêmica. Texto revisado para leitura no GitHub.

O que são estruturas de decisão?

São comandos que permitem ao programa escolher o que fazer com base em uma condição.Exemplo: Se estiver chovendo, levo o guarda-chuva. Se não, saio sem ele.

O que são estruturas de repetição?

São comandos usados para repetir uma ação várias vezes, enquanto uma condição for verdadeira.Exemplo: Contar de 1 até 10 sem precisar escrever cada número manualmente.

O que é pseudocódigo e para que serve?

É uma forma de escrever o passo a passo de um programa, sem regras rígidas, parecendo uma mistura de português com código.Serve para planejar e entender o que o programa vai fazer antes de programar de verdade.

Como essas estruturas ajudam a criar algoritmos eficientes?

A decisão permite que o programa escolha o melhor caminho.

A repetição evita repetir código várias vezes.Juntas, tornam o algoritmo mais rápido, organizado e fácil de manter.

INÍCIO

// Etapa 1: Dobrar e guardar roupas

roupa ← 1

ENQUANTO roupa &lt;= 5 FAÇA

ESCREVA "Dobrar e guardar a roupa ", roupa

roupa ← roupa + 1

FIMENQUANTO

// Etapa 2: Arrumar a cama

ESCREVA "Esticar o lençol"

ESCREVA "Colocar o travesseiro no lugar"

ESCREVA "Arrumar o cobertor"

// Etapa 3: Limpar a mesa do computador

ESCREVA "O computador está ligado? (1 para sim, 0 para não)"

LEIA computadorLigado

SE computadorLigado = 1 ENTÃO

ESCREVA "Desligue o computador antes de limpar a mesa"

SENÃO

ESCREVA "Limpar a mesa de estudos"

ESCREVA "Passar pano no monitor, teclado e mesa"

FIMSE

ESCREVA "Quarto arrumado com sucesso!"

FIM
