# Simulação de incidente de segurança

> Registro da atividade acadêmica. Texto revisado para leitura no GitHub.

Luis Eduardo 04/10/2025

TURMA: TÉCNICO EM DESENVOLVIMENTO DE SISTEMAS

SIMULANDO UM INCIDENTE DE SEGURANÇA

1) Cabeçalho do caso

Caso escolhido: Exposição de dados de pacientes em sistema de clínicas e consultórios (empresa provedora de software de gestão clínica).

Resumo do ocorrido (1 frase): Um banco de dados de um provedor de sistemas para clínicas ficou exposto, permitindo acesso a informações pessoais e dados de saúde de milhares de pacientes.

2) O que aconteceu (passos simples)

· Sistema da empresa estava acessível sem proteção adequada (erro de configuração / falta de controle de acesso).

· Dados pessoais e sensíveis (nome, telefone, CPF, registros médicos, prescrições) ficaram acessíveis publicamente.

· Jornalismo investigativo identificou a base exposta e noticiou o incidente.

3) Quais normas da LGPD foram infringidas (versão curta)

· Princípio da segurança (Art. 6º, VII) — não foram adotadas medidas técnicas/administrativas adequadas.

· Obrigação de implementar medidas de segurança (Art. 46) — falha nas práticas de governança e proteção.

· Comunicação de incidentes (Art. 48) — obrigação de notificar ANPD e titulares quando houver risco ou dano.

· Proteção de dados sensíveis (Arts. 11 e 7) — exposição de dados de saúde requer cuidado e base legal específica.

4) Responsabilidades da empresa após descobrir o vazamento (passo a passo)

### 1. Conter o incidente: bloquear o acesso, corrigir a falha e aplicar patches.

2. Investigar e registrar: documentar causa, extensão e ações tomadas (registro de incidente).

### 3. Notificar a ANPD: comunicar o incidente se houver risco ou dano relevante aos titulares.

4. Avisar os titulares afetados: informar quais dados foram expostos e orientações práticas (troca de senhas, monitoramento, etc.).

5. Mitigar danos: oferecer suporte e medidas para reduzir impactos (por exemplo, orientação ou monitoramento quando aplicável).

### 6. Revisar controles: implementar melhorias de segurança, treinamentos e políticas internas.

5) Penalidades possíveis pela ANPD (resumido — Art. 52)

· Advertência com prazo para correção.

· Multa (até 2% do faturamento no Brasil, limitada a R$50.000.000,00) e multa diária.

· Publicização da infração.

· Bloqueio ou eliminação dos dados relacionados.

· Suspensão ou proibição parcial/total das atividades relacionadas ao tratamento de dados por prazo determinado.

6) Recomendações práticas (simples)

· Corrigir imediatamente controles de acesso e configurar autenticação/criptografia.

· Documentar todo o processo de resposta ao incidente (evidências de remediation).

· Comunicar com clareza os titulares e a ANPD conforme a lei.

· Fazer avaliações de risco regulares e treinar equipes sobre segurança de dados.
