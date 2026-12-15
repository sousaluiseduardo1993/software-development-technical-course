Algoritmo "Logico"
// Disciplina   : [Linguagem e Lógica de Programação]
// Professor   : Hudson Neves
// Descrição   : Aqui você descreve o que o programa faz! (função)
// Autor(a)    : Luis Eduardo de Sousa
// Data atual  : 07/05/2025
Var
// Seção de Declarações das variáveis
    idade: inteiro
    temHabilitacao: logico

Inicio
// Seção de Comandos, procedimento, funções, operadores, etc...
    escreva("Digite a idade: ")
    leia(idade)
    escreva("Possui habilitação? (verdadeiro/falso): ")
    leia(temHabilitacao)
    se (idade >= 18) e (temHabilitacao = verdadeiro) entao
    escreval("Pode dirigir")
    senao
    escreval("Não pode dirigir")
    fimse

Fimalgoritmo