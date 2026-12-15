# Fórmulas de planilha

> Registro da atividade acadêmica. Texto revisado para leitura no GitHub.

CONT.SE

=CONT.SE($E$6:$E$18;L6)

=CONT.SE(B7:J7;"&lt;&gt;700")

=CONT.SE(B6:J6;"&lt;=300")

=CONT.SE($B$6:$B$34;"*"&amp;F7&amp;"*")

O &amp; concatena F7 com *, permitindo buscar o texto dentro das células, independentemente da posição.

O &amp; é usado para unir textos ou valores em uma célula, permitindo construir frases ou critérios mais complexos.

O asterisco * no Excel permite buscar qualquer sequência de caracteres em uma célula, tornando a pesquisa mais flexível e abrangente.

Use CONT.SE quando precisar contar quantas vezes um critério aparece em um intervalo de dados.

SOMASE

=SOMASE(B3:J3;"&gt;100")

=SOMASE(B7:J7;"&lt;&gt;200")

=SOMASE($B$2:$B$20;J11;$C$2:E20)

=SOMASE($B$2:$B$20;"Recursos Humanos";$C$2:G20)

=SOMASE($B$6:$B$34;"*"&amp;F16&amp;"*";$C$6:$C$34)

Ou seja, a fórmula soma os valores em $C$6:$C$34 onde o texto de F16 aparece em qualquer parte do texto no intervalo $B$6:$B$34.

Use SOMASE quando precisar somar valores com base em um único critério.

Use SOMASE quando precisar somar apenas os valores que atendem a uma condição.

SE

=SE(B28&gt;C28;"VALOR 1 MAIOR";"VALOR 2 MAIOR")

=SE(B5&lt;12;"ACESSO LIBERADO";"ACEESSO NEGADO")

Esse brinquedo só permite crianças com idade abaixo de 12 anos.

=SE(D5&gt;B5;"ERRO VENDA";B5-D5)

=SE(B3&gt;=700;B3*9%;B3*7%)

=SE(E3&gt;=8;"CLASSIFICADO";"DESCLASSIFICADO")

=SE(E3&lt;10;"NORMAL";SE(E3=10;"BALANÇA...";"RUIM DEMAIS"))

=SE(C3&gt;5;"ÓTIMO";SE(C3&lt;5;"PÉSSIMO";"REGULAR"))

=SE(C3="Aprovado";"Parabéns. Continue Assim.";SE(C3="Reprovado";"Atenção. Estude Mais."))

=SE(C3&gt;3;C3*10%;SE(C3&lt;3;0;C3*5%))

A fórmula aplica 10% se C3 for maior que 3, 5% se for igual a 3 e 0 se for menor que 3.

=SE(A3="CA";"Cartão";SE(A3="CH";"Cheque";"Boleto"))

=SE(E8=$B$4;D8*$C$4;D8*$C$5)

A fórmula verifica se E8 é igual a $B$4. Se for, multiplica D8 por $C$4; caso contrário, multiplica D8 por $C$5.

=SE(D4&lt;&gt;0;"EM ATRASO";"QUITADO")

=SE(B8&lt;=18,5;"ABAIXO DO PESO";SE(B8&lt;=24,9;"PESO IDEAL";SE(B8&lt;=29,9;"LEVEMENTE ACIMA DO PESO";SE(B8&lt;=34,9;"OBESIDADE GRAU 1";SE(B8&lt;=39,9;"OBESIDADE GRAU 2";"OBESIDADE GRAU 3")))))

A fórmula classifica o valor em B8 de acordo com o IMC, retornando a categoria correspondente, como "ABAIXO DO PESO", "PESO IDEAL", "LEVEMENTE ACIMA DO PESO", "OBESIDADE GRAU 1", "OBESIDADE GRAU 2" ou "OBESIDADE GRAU 3".

Use SE quando houver apenas uma condição ou quando precisar de um caso verdadeiro e um falso.

SES

=@SES(C3&lt;=400;C3*10%;C3&lt;=700;C3*9%;C3&gt;700;C3*8%)

A fórmula aplica 10% se C3 for até 400, 9% se estiver entre 401 e 700, e 8% se for acima de 700.

A função SES verifica condições em ordem e retorna o primeiro valor correspondente.

=@SES(MÉDIA(C5:F5)&gt;=7;"APROVADO";MÉDIA(C5:F5)&lt;=4,9;"REPROVADO";MÉDIA(C5:F5)&lt;=6,9;"RECUPERAÇÃO")

A fórmula calcula a média e classifica como "APROVADO" (≥7), "REPROVADO" (≤4,9) ou "RECUPERAÇÃO" (entre 5 e 6,9).

=C6+@SES(D6=$G$7;C6*$H$7;D6=$G$8;C6*$H$8;D6=$G$9;C6*$H$9;D6=$G$10;C6*$H$10)

A fórmula adiciona a C6 um valor extra, que é um percentual de C6, dependendo do que está em D6.

Use SES quando houver múltiplas condições a serem testadas em sequência, evitando aninhamento de várias funções SE.

CONT.SES

=CONT.SES(F6:F19;"PENDENTE";D6:D19;L8)

Essa fórmula conta quantas vezes as células de F6:F19 contêm "PENDENTE" e as células de D6:D19 correspondem ao valor de L8.

=CONT.SES(A2:A30;H7;B2:B30;I7)

=CONT.SES(C2:C11;"F";B2:B11;"LAJEADO";E2:E11;"UNIMED";F2:F11;"CASADO")

=CONT.SES(G4:G108;B5;I4:I108;C5)

Essa fórmula conta as células em G4:G108 que são iguais ao valor em B5, e também as células em I4:I108 que são iguais ao valor em C5, atendendo a ambas as condições simultaneamente.

Use CONT.SES quando você precisar contar células que atendem a múltiplas condições em diferentes intervalos, garantindo que todas as condições sejam atendidas simultaneamente.

SOMASES

=SOMASES(E6:E19;F6:F19;H6;D6:D19;H8)

A fórmula usa as três colunas (F6:F19, D6:D19, e E6:E19) para somar os valores da coluna E6:E19 que atendem a essas duas condições ao mesmo tempo.

=SOMASES(D2:D30;A2:A30;H11;B2:B30;I11)

=SOMASES(H2:H11;C2:C11;"F";B2:B11;"LAJEADO")

=SOMASES(LUCRO;MES_ANO;B6;REGIAO;B8;SEG_CLIENTE;B10)

=SOMASES(RECEITA;MES_ANO;B6;REGIAO;B8;SEG_CLIENTE;B10)

=SOMASES(DESPESA;MES_ANO;B6;REGIAO;B8;SEG_CLIENTE;B10)

Essas fórmulas somam os valores de LUCRO, RECEITA e DESPESA, com base nos critérios de mesmo mês/ano, região e segmento de cliente.

Use SOMASES quando precisar somar valores de um intervalo com base em múltiplos critérios em diferentes intervalos.

SE(OU

=SE(OU(C5&gt;G5;D5&gt;G5;E5&gt;G5;);"SIM";"NÃO")

=SE(OU(D4=B17; D4=B18); "Classificado"; "Desclassificado")`

=SE(OU(E10&gt;7;F10&gt;7;);"Aprovado";"Exame")

Use SE(OU(...)) quando você precisar testar várias condições e desejar que a fórmula retorne um valor se qualquer uma das condições for verdadeira.

SE(E

=SE(E(C5&gt;$G$5;D5&gt;$G$5;E5&gt;$G$5);"SIM";"NÃO")

=SE(E(B5&lt;=15;C5&lt;1,6);"Permitido";"Negado")

=SE(E(H4&gt;=7;I4&gt;=70%);"Aprovados";"Reprovados")

=SE(E(B5&lt;10;C5="Estudante");"Meia";"Inteira")

=SE(E(F10&gt;21;E10="SOLTEIRO(a)");"Grupo 1";SE(E(F10&gt;21;E10="CASADO(a)");"Grupo 2";"Não Classificado"))

=SE(E(F8="Sul";G8&gt;=100000);G8*12%;SE(G8&gt;=125000;G8*12%;0))

Use SE(E(...)) quando precisar testar se todas as condições são verdadeiras ao mesmo tempo. Se forem, um valor será retornado; se não, outro valor será retornado.
