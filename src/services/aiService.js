import api from '../api/axios';


export async function sendChatMessage(message, history = []) {
    const response = await api.post(
        '/ai/chat',
        {message,history},
        {timeout: 30000}
    );
    
    return {
        cevap: response.data?.cevap ?? '',
        kullanilanAraclar : Array.isArray(response.data?.kullanilanAraclar)
        ?response.data.kullanilanAraclar
        : [],
        toplamToken: response.data?.toplamToken ?? 0,
    };
}
