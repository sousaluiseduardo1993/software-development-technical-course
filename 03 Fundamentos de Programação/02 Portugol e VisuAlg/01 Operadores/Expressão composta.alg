Algoritmo "ExpressaoComposta"
// Disciplina   : [Linguagem e Lógica de Programação]
// Professor    : Hudson Neves
// Descrição    : Aqui você descreve o que o programa faz! (função)
// Autor(a)     : Luis Eduardo de Sousa
// Data atual   : 07/05/2025

Var
    // Seção de Declarações das variáveis
    idade: inteiro
    temRG, temCPF: logico

Inicio
    // Seção de Comandos, procedimento, funções, operadores, etc...
    escreva("Digite a idade: ")
    leia(idade)

    escreva("Tem RG? (verdadeiro/falso): ")
    leia(temRG)

    escreva("Tem CPF? (verdadeiro/falso): ")
    leia(temCPF)

    se (idade >= 18) e (temRG) e (temCPF) entao
        escreval("Pode se cadastrar")
    senao
        escreval("Não pode se cadastrar")
    fimse

Fimalgoritmo
