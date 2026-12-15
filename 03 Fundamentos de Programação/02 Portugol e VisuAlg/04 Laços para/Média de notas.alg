Algoritmo "Media notas"
// Disciplina   : [Linguagem e Lógica de Programação]
// Professor   : Hudson Neves
// Descrição   : Aqui você descreve o que o programa faz! (função)
// Autor(a)    : Luis Eduardo de Sousa
// Data atual  : 11/05/2025
Var
// Seção de Declarações das variáveis 
    nota, soma: real
    contador: inteiro

Inicio
// Seção de Comandos, procedimento, funções, operadores, etc... 
    soma := 0
    contador := 0
    repita
    escreva("Digite uma nota (negativa para sair): ")
    leia(nota)
    se nota >= 0 entao
    soma := soma + nota
    contador := contador + 1
    fimse
    ate nota < 0
    se contador > 0 entao
    escreval("Media das notas: ", soma / contador)
    senao
    escreval("Nenhuma nota valida foi informada.")
    fimse

Fimalgoritmo