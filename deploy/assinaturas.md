# Assinaturas por projeto

O Super Admin abre Negócio → Assinaturas e seleciona Meu Comércio. O cadastro exige nome, CPF ou CNPJ, plano, tolerância e vencimento opcional. Só gere a senha inicial quando puder entregá-la ao contratante. A senha aparece uma vez. O primeiro usuário deve ser o proprietário.

O painel usa o documento normalizado como identificador de acesso e mostra apenas os quatro caracteres finais. O identificador interno de sincronização é aleatório. O serviço de licenças usa MEUCOMERCIO_SYNC_KEY no portal e PORTAL_SYNC_KEY na API do Meu Comércio. Configure a mesma chave aleatória nos dois servidores, fora do Git. A sincronização ocorre aproximadamente a cada minuto. Só o Meu Comércio possui sincronização automática de acesso nesta versão.

Confira o crédito na conta e confirme o Pix com o identificador único da transação. A baixa integral registra a receita no Financeiro e avança uma mensalidade. Se houver outras mensalidades em atraso, o bloqueio pode continuar. As datas usam o horário de Brasília. Com tolerância zero, o primeiro dia após o vencimento suspende o acesso. A baixa não remove bloqueio manual nem cancelamento.

O plano pode ser arquivado sem mudar contratos. Para alterar preços, crie outro plano e migre as lojas desejadas. Reduções de vagas exigem desativar primeiro os usuários excedentes. O projeto deve existir no cadastro central.

Para instalar sobre a versão anterior do portal, aplique uma única vez prisma/billing.sql e depois prisma/contractor.sql. Em seguida, gere o Prisma Client e compile a API e a web. O teste `node --env-file=.env apps/api/test/billing.cjs` usa um schema temporário e requer API compilada e permissão para criá-lo. Não se usa o teste para registrar recebimentos reais.

Pontos pendentes incluem recuperação da senha compartilhada após a primeira sincronização, conciliação automática, notificação de vencimento e tratamento de estorno de mensalidade. Não force exclusão de lançamento contábil vinculado a uma baixa.
