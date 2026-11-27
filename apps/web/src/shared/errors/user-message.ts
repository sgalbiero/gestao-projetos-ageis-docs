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
  return error.message;
}
