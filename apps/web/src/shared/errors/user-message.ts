import { ApiError } from '../../services/http-client.js';

export function userMessage(error: unknown) {
  if (!(error instanceof ApiError)) return 'Não foi possível processar a solicitação.';
  if (error.code === 'DUPLICATE_RESOURCE') return 'Já existe uma conta com esse login.';
  if (error.code === 'IDEMPOTENCY_CONFLICT') {
    return 'Os dados mudaram durante a repetição. Revise o formulário e tente novamente.';
  }
  if (error.code === 'VALIDATION_FAILED') {
    return 'Confira os campos informados e os requisitos de senha.';
  }
  if (error.code === 'VERSION_CONFLICT') {
    return 'Os dados foram alterados por outra operação. Recarregue os dados, revise os valores e confirme novamente.';
  }
  if (error.code === 'RESOURCE_NOT_FOUND') {
    return 'O recurso não está mais disponível para esta operação.';
  }
  if (error.code === 'FORBIDDEN') {
    return 'Sua conta não tem permissão para concluir esta operação.';
  }
  return error.message;
}
