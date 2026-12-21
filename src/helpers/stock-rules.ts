// A comparação por calendário evita calcular idade usando uma duração fixa em milissegundos.
export function isAdult(birth: Date, now: Date) {
  const year = now.getUTCFullYear() - birth.getUTCFullYear();
  const birthdayPassed = now.getUTCMonth() > birth.getUTCMonth() ||
    (now.getUTCMonth() === birth.getUTCMonth() && now.getUTCDate() >= birth.getUTCDate());
  return year - (birthdayPassed ? 0 : 1) >= 18;
}
