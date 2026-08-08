# ADR-001: Seleção da Stack Tecnológica

**Status**: APROVADO
**Data**: 2026-08-07
**Autores**: Finora Architecture Team

## Contexto

O projeto Finora necessita de uma stack tecnológica que equilibre:
- Segurança (requisito crítico #1)
- Integridade dos dados (requisito crítico #2)
- Escalabilidade (suportar crescimento de 1 a 100k+ usuários)
- Manutenibilidade (código limpo, bem estruturado)
- Produtividade (desenvolvimento rápido sem gambiarras)
- Comunidade e documentação

## Decisão

**Aprovado a seguinte stack:**

### Backend
- **NestJS** + **TypeScript**
  - Framework robusto com arquitetura opinionada (Controllers, Services, Repositories)
  - Suporte nativo a TypeScript com injeção de dependência
  - Excelente para testes (unitários, integração)
  - Comunidade ativa e documentação profissional
  - Integração nativa com Passport.js para autenticação

### Frontend
- **React 18** + **TypeScript** + **Vite**
  - Biblioteca moderna para UIs responsivas
  - TypeScript garante segurança de tipos
  - Vite oferece build rápido e hot reload
  - Material-UI para design system consistente
  - React Router para navigation
  - Zustand para state management leve

### Banco de Dados
- **PostgreSQL 15**
  - SQL relacional robusto e confiável
  - Excelente para dados financeiros (DECIMAL, transações, constraints)
  - Performance, escalabilidade, maturidade
  - Suporte a JSON (para prefências do usuário)
  - Índices eficientes

### ORM
- **TypeORM**
  - Migrations robustas e versionadas
  - Relacionamentos complexos bem suportados
  - Transactions e query builder poderoso
  - Integração perfeita com NestJS
  - Validações e hooks

### Autenticação
- **JWT (JSON Web Tokens)** + **Refresh Tokens**
- **Argon2id** para hash de senhas
- **Passport.js** integrado ao NestJS

### Containerização
- **Docker & Docker Compose**
  - Desenvolvimento consistente entre máquinas
  - Ambiente reproduzível
  - Preparação para deploy em produção

## Alternativas Consideradas

| Alternativa | Vantagens | Desvantagens | Motivo da Rejeição |
|-------------|----------|----------|-----------|
| **NestJS (APROVADO)** | Arquitetura clara, TypeScript nativo, testes fáceis | Curva de aprendizado | ✅ Escolhido |
| Express.js | Minimalista, leve | Falta estrutura, mais código boilerplate | Não escalável para nossos requisitos |
| Django/FastAPI | Rápido de prototipagem | Python (diferentes devs) | Decidimos por Node.js |
| Next.js para Backend | Fullstack | Complexo para API pura | Separação de responsabilidades |
| **React (APROVADO)** | Maduro, comunidade grande, componentes | - | ✅ Escolhido |
| Vue.js | Mais simples | Comunidade menor | Equipe conhece React |
| Angular | Completo | Overhead para este projeto | Complexity desnecessária |
| **PostgreSQL (APROVADO)** | Robusto, ACID, JSON | - | ✅ Escolhido |
| MySQL | Alternativa SQL | Menos recursos financeiros | PostgreSQL é superior |
| MongoDB | NoSQL, flexível | Não é ideal para dados financeiros | ACID e constraints críticas |
| **Argon2id (APROVADO)** | Moderno, seguro | Pouco mais lento | ✅ Escolhido |
| bcrypt | Popular | Menos seguro que Argon2 | Argon2 é superior |
| scrypt | Alternativa | Menos usado | Argon2 é mais recomendado |

## Consequências

### Positivas ✅
- Arquitetura escalável e preparada para crescimento
- Segurança built-in no framework
- Excelente documentação e comunidade
- Fácil manutenção e refatoração
- Testes bem suportados
- Performance adequada
- Stack modern e profissional

### Desafios ⚠️
- TypeScript requer configuração inicial
- NestJS tem curva de aprendizado
- Docker requer conhecimento de containerização

### Mitigação
- Documentação clara do projeto
- Exemplos no repositório
- Code reviews para manter padrões

## Validação

- ✅ Segurança: Argon2id + JWT + ORM protegido
- ✅ Integridade: PostgreSQL com ACID
- ✅ Escalabilidade: Arquitetura modular
- ✅ Manutenibilidade: SOLID + Clean Architecture
- ✅ Produtividade: Frameworks modernos
- ✅ Comunidade: Todas opções são maduras

## Referências

- [NestJS Documentation](https://docs.nestjs.com/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [TypeORM Documentation](https://typeorm.io/)
- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vitejs.dev/)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)

---

**Approved by**: Finora Architecture Team
**Implementation**: FASE 1 - Fundação
