import axios from 'axios';
import dbQueryService from './databaseQueryService';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export class ChatService {
  private ollamaUrl = 'http://localhost:11434/api/chat';

  // Detect if user is asking for data
  private detectIntent(message: string): { needsData: boolean; queryType: string | null } {
    const lowerMessage = message.toLowerCase();
    
    // Check for data queries
    if (lowerMessage.includes('show') || lowerMessage.includes('list') || 
        lowerMessage.includes('give me') || lowerMessage.includes('get') ||
        lowerMessage.includes('what are') || lowerMessage.includes('tell me about')) {
      
      if (lowerMessage.includes('approved')) {
        return { needsData: true, queryType: 'approved' };
      }
      if (lowerMessage.includes('rejected') || lowerMessage.includes('declined')) {
        return { needsData: true, queryType: 'rejected' };
      }
      if (lowerMessage.includes('pending')) {
        return { needsData: true, queryType: 'pending' };
      }
      if (lowerMessage.includes('high risk')) {
        return { needsData: true, queryType: 'high_risk' };
      }
      if (lowerMessage.includes('low risk')) {
        return { needsData: true, queryType: 'low_risk' };
      }
      if (lowerMessage.includes('medium risk')) {
        return { needsData: true, queryType: 'medium_risk' };
      }
      if (lowerMessage.includes('statistics') || lowerMessage.includes('stats') || 
          lowerMessage.includes('overview') || lowerMessage.includes('summary')) {
        return { needsData: true, queryType: 'statistics' };
      }
      if (lowerMessage.includes('all loans') || lowerMessage.includes('all applications')) {
        return { needsData: true, queryType: 'all' };
      }
    }
    
    return { needsData: false, queryType: null };
  }

  // Fetch relevant data from database
  private async fetchData(queryType: string): Promise<string> {
    try {
      let data: any;
      
      switch (queryType) {
        case 'approved':
          data = await dbQueryService.getApprovedLoans();
          return this.formatLoanData(data, 'Approved');
          
        case 'rejected':
          data = await dbQueryService.getRejectedLoans();
          return this.formatLoanData(data, 'Rejected');
          
        case 'pending':
          data = await dbQueryService.getPendingLoans();
          return this.formatLoanData(data, 'Pending');
          
        case 'high_risk':
          data = await dbQueryService.getLoansByRiskLevel('high');
          return this.formatLoanData(data, 'High Risk');
          
        case 'medium_risk':
          data = await dbQueryService.getLoansByRiskLevel('medium');
          return this.formatLoanData(data, 'Medium Risk');
          
        case 'low_risk':
          data = await dbQueryService.getLoansByRiskLevel('low');
          return this.formatLoanData(data, 'Low Risk');
          
        case 'statistics':
          data = await dbQueryService.getStatistics();
          return this.formatStatistics(data);
          
        case 'all':
          data = await dbQueryService.getApprovedLoans();
          const rejected = await dbQueryService.getRejectedLoans();
          const pending = await dbQueryService.getPendingLoans();
          return this.formatAllLoans([...data, ...rejected, ...pending]);
          
        default:
          return '';
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      return 'Error fetching data from database.';
    }
  }

  // Format loan data for LLM
  private formatLoanData(loans: any[], category: string): string {
    if (loans.length === 0) {
      return `No ${category.toLowerCase()} loans found in the database.`;
    }

    let formatted = `Here are the ${category} loans from the database:\n\n`;
    loans.forEach((loan, index) => {
      formatted += `${index + 1}. ${loan.applicant_name}\n`;
      formatted += `   - Loan Amount: $${loan.loan_amount.toLocaleString()}\n`;
      formatted += `   - Purpose: ${loan.loan_purpose}\n`;
      formatted += `   - Credit Score: ${loan.credit_score}\n`;
      formatted += `   - Risk Level: ${loan.risk_level}\n`;
      formatted += `   - Annual Income: $${loan.annual_income?.toLocaleString() || 'N/A'}\n`;
      formatted += `   - Email: ${loan.email}\n\n`;
    });
    
    formatted += `\nTotal ${category} Loans: ${loans.length}\n`;
    formatted += `Total Amount: $${loans.reduce((sum, l) => sum + Number(l.loan_amount), 0).toLocaleString()}`;
    
    return formatted;
  }

  // Format all loans
  private formatAllLoans(loans: any[]): string {
    if (loans.length === 0) {
      return 'No loans found in the database.';
    }

    let formatted = 'Here are all the loan applications:\n\n';
    loans.forEach((loan, index) => {
      formatted += `${index + 1}. ${loan.applicant_name} - ${loan.status.toUpperCase()}\n`;
      formatted += `   - Amount: $${loan.loan_amount.toLocaleString()} for ${loan.loan_purpose}\n`;
      formatted += `   - Credit Score: ${loan.credit_score} | Risk: ${loan.risk_level}\n\n`;
    });
    
    return formatted;
  }

  // Format statistics
  private formatStatistics(stats: any): string {
    return `Portfolio Statistics:\n\n` +
      `Total Applications: ${stats.total}\n` +
      `- Approved: ${stats.approved} (${((stats.approved/stats.total)*100).toFixed(1)}%)\n` +
      `- Rejected: ${stats.rejected} (${((stats.rejected/stats.total)*100).toFixed(1)}%)\n` +
      `- Pending: ${stats.pending} (${((stats.pending/stats.total)*100).toFixed(1)}%)\n\n` +
      `Risk Distribution:\n` +
      `- High Risk: ${stats.high_risk}\n` +
      `- Medium Risk: ${stats.medium_risk}\n` +
      `- Low Risk: ${stats.low_risk}\n\n` +
      `Financial Metrics:\n` +
      `- Total Loan Amount: $${Number(stats.total_loan_amount).toLocaleString()}\n` +
      `- Average Loan Amount: $${Number(stats.avg_loan_amount).toFixed(2).toLocaleString()}\n` +
      `- Average Credit Score: ${Number(stats.avg_credit_score).toFixed(0)}`;
  }

  async sendMessage(messages: Message[], userMessage: string): Promise<string> {
    try {
      // Detect if user wants data
      const { needsData, queryType } = this.detectIntent(userMessage);
      
      let contextData = '';
      if (needsData && queryType) {
        contextData = await this.fetchData(queryType);
      }

      const systemMessage = {
        role: 'system',
        content: `You are an AI assistant specializing in credit risk analysis for a Credit Risk Platform. 

${contextData ? 'IMPORTANT: Use the following REAL DATA from the database to answer the user\'s question:\n\n' + contextData + '\n\n' : ''}

You help with:
- Analyzing credit risk patterns
- Explaining approval/rejection decisions
- Providing insights on portfolio composition
- Answering questions about credit scores and risk levels
- Suggesting risk mitigation strategies

When data is provided above, use that EXACT data in your response. Format it nicely and provide insights.
Be concise, professional, and data-driven. Keep responses under 300 words unless asked for more detail.`
      };

      const formattedMessages = [
        systemMessage,
        ...messages,
        { role: 'user', content: userMessage }
      ];

      const response = await axios.post(this.ollamaUrl, {
        model: 'llama3.2',
        messages: formattedMessages,
        stream: false,
        options: {
          temperature: 0.3, // Lower temperature for more factual responses
          num_predict: 800
        }
      }, {
        timeout: 60000
      });

      return response.data.message.content;
    } catch (error: any) {
      console.error('Ollama chat error:', error?.message || error);
      
      if (error?.code === 'ECONNREFUSED') {
        throw new Error('Cannot connect to Ollama. Make sure Ollama is running.');
      }
      
      throw new Error('Failed to get response from LLM');
    }
  }

  async checkHealth(): Promise<boolean> {
    try {
      await axios.get('http://localhost:11434/api/tags', { timeout: 5000 });
      return true;
    } catch (error) {
      return false;
    }
  }
}

export default new ChatService();