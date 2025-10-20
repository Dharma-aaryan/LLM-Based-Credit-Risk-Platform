import { Request, Response } from 'express';
import chatService from '../services/chatService';

export const sendChatMessage = async (req: Request, res: Response) => {
  try {
    const { message, history } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const response = await chatService.sendMessage(history || [], message);
    
    res.json({ 
      success: true, 
      message: response 
    });
  } catch (error: any) {
    console.error('Chat controller error:', error);
    res.status(500).json({ 
      success: false, 
      error: error?.message || 'Failed to process chat message' 
    });
  }
};

export const checkChatHealth = async (req: Request, res: Response) => {
  try {
    const isHealthy = await chatService.checkHealth();
    
    res.json({ 
      success: true, 
      healthy: isHealthy,
      message: isHealthy 
        ? 'Chat service is running' 
        : 'Ollama is not responding'
    });
  } catch (error) {
    res.json({ 
      success: false, 
      healthy: false,
      message: 'Failed to check chat service status'
    });
  }
};