<p align="center"><img src="logo.png" width="360" alt="Cyber Tube VSL"></p>

# Cyber Tube VSL Free · 1.0.0

**Publique uma VSL com um botão de compra que aparece na hora certa.**

[Português](README.md) · [English](README.en.md) · [Español](README.es.md) · [Conheça a versão PRO](https://cybertube-pro.pages.dev/?lang=pt&utm_source=github&utm_medium=referral&utm_campaign=upgrade_pro&utm_content=readme_pt_top)

Cole o link de um MP4, escolha a chamada de play e confira o resultado enquanto edita. O estúdio gera um bloco HTML independente para seu site ou para o Elementor. Funciona no navegador, sem cadastro, instalação de pacotes ou servidor de aplicação.

![Estúdio do Cyber Tube VSL Free com editor e prévia ao vivo](studio.png)

## Comece em poucos minutos

1. No GitHub, selecione **Code → Download ZIP**. Extraia a pasta inteira e abra **index.html** no navegador. Para usar online, publique a pasta em um serviço de hospedagem estática.
2. Dê um nome à VSL. Cole uma URL pública HTTPS que aponte diretamente para um arquivo `.mp4`. O vídeo permanece no seu provedor.
3. Ajuste a cor, a chamada e a proporção. O modo automático escolhe entre horizontal (16:9) e vertical (9:16).
4. Para incluir uma oferta, cole o link HTTPS do checkout e informe os segundos. Para revelar a oferta aos **2min30s**, digite **150**. Confira o botão na prévia.
5. Clique em **Salvar VSL** para editar mais tarde. Em **Gerar HTML**, copie o bloco completo para um widget HTML do Elementor ou baixe a página independente. Teste o som e o destino da oferta na página publicada.

Ao editar um projeto, gere e publique o HTML novamente. A página precisa permitir scripts embutidos. O código exportado inclui o player e pode funcionar sem o estúdio.

## Como o player se comporta

- A prévia silenciosa é opcional e depende do navegador. O play do visitante inicia o vídeo com som ou retoma a posição gravada.
- A barra inteligente avança mais rápido no início. O tempo real de reprodução determina a oferta. A barra não permite arrastar para avançar.
- O visitante pode pausar, silenciar, expandir o vídeo e assistir novamente. A tela cheia depende do navegador e das permissões da página.
- O player exibe um link discreto para o Cyber Tube. Os controles personalizados não impedem o acesso direto ao arquivo público.

### Hospedar no Cloudflare R2

Envie o MP4 para um bucket destinado a arquivos públicos. Para campanhas, conecte um domínio próprio. Reserve o endereço de desenvolvimento para testes. Copie a URL do **arquivo**, incluindo o nome e a extensão. Abra em uma janela privada para verificar se toca sem login. Nunca cole credenciais ou chaves no editor.

## Free e PRO

| Recurso | Free | PRO |
| --- | --- | --- |
| MP4 público, incluindo R2, e oferta programada | Sim | Sim |
| Gerenciamento de projetos | Neste navegador | Painel online |
| Retenção e origem do tráfego | Demo simulada | Dados das publicações |
| Testes A/B | Demo simulada | Distribuição e comparação de variantes |
| Análise de métricas com ChatGPT | — | Prompt editável |

[Ver a apresentação do Cyber Tube PRO ↗](https://cybertube-pro.pages.dev/?lang=pt&utm_source=github&utm_medium=referral&utm_campaign=upgrade_pro&utm_content=readme_pt_pro)

## Dados e privacidade

A biblioteca usa o armazenamento local do navegador. Ela não tem limite de projetos imposto pelo editor, mas depende do espaço disponível. Limpar os dados do site, trocar de dispositivo ou mover o arquivo local pode tornar a biblioteca inacessível. Guarde o HTML exportado. A retomada usa a posição salva nesse navegador para a URL do vídeo.

O Free não envia métricas para o Cyber Tube. O provedor de vídeo recebe a requisição do MP4. O checkout e a página PRO abrem por ação do visitante. Os dados das demonstrações são fictícios.

## Para desenvolvedores

- [index.html](index.html) e [studio.css](studio.css) — interface em português.
- [studio.js](studio.js) — configuração, biblioteca, demonstrações e exportação.
- [player.js](player.js) — player MP4 com estilos isolados em Shadow DOM.

## Licença

O código e a documentação da edição Free usam a [licença MIT](LICENSE). A marca Cyber Tube, o logotipo, o ícone e a edição PRO estão fora dessa licença. Preserve os créditos da licença ao redistribuir o código e use sua própria identidade visual em produtos derivados.
