/**
 * ============================================================================
 * MODUL GENERATE SOAL AI STANDAR KEMENDIKNAS (ai_service.gs)
 * ============================================================================
 */
function saveGeminiApiKey(pinInput, apiKey) {
  if (!verifyTeacherPin(pinInput).success) throw new Error('PIN Guru salah.');
  PropertiesService.getScriptProperties().setProperty('GEMINI_API_KEY', String(apiKey || '').trim());
  return { success: true };
}