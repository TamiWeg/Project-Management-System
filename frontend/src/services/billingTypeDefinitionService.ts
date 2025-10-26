import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5210/api';

export interface BillingTypeDefinition {
  id: number;
  name: string;
  description: string;
  defaultPrice: number;
  defaultMonthlyCost: number;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateBillingTypeDefinitionDto {
  name: string;
  description: string;
  defaultPrice: number;
  defaultMonthlyCost: number;
  isActive?: boolean;
}

export interface UpdateBillingTypeDefinitionDto {
  name: string;
  description: string;
  defaultPrice: number;
  defaultMonthlyCost: number;
  isActive: boolean;
}

export interface BillingTypeDefinitionFilter {
  searchTerm?: string;
  isActive?: boolean;
}

class BillingTypeDefinitionService {
  private axiosInstance = axios.create({
    baseURL: API_BASE_URL,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  async getAll(): Promise<BillingTypeDefinition[]> {
    const response = await this.axiosInstance.get<BillingTypeDefinition[]>('/billingtypedefinition');
    return response.data;
  }

  async getActive(): Promise<BillingTypeDefinition[]> {
    const response = await this.axiosInstance.get<BillingTypeDefinition[]>('/billingtypedefinition/active');
    return response.data;
  }

  async getById(id: number): Promise<BillingTypeDefinition> {
    const response = await this.axiosInstance.get<BillingTypeDefinition>(`/billingtypedefinition/${id}`);
    return response.data;
  }

  async search(filter: BillingTypeDefinitionFilter): Promise<BillingTypeDefinition[]> {
    const response = await this.axiosInstance.post<BillingTypeDefinition[]>('/billingtypedefinition/search', filter);
    return response.data;
  }

  async create(dto: CreateBillingTypeDefinitionDto): Promise<BillingTypeDefinition> {
    const response = await this.axiosInstance.post<BillingTypeDefinition>('/billingtypedefinition', dto);
    return response.data;
  }

  async update(id: number, dto: UpdateBillingTypeDefinitionDto): Promise<BillingTypeDefinition> {
    const response = await this.axiosInstance.put<BillingTypeDefinition>(`/billingtypedefinition/${id}`, dto);
    return response.data;
  }

  async delete(id: number): Promise<void> {
    await this.axiosInstance.delete(`/billingtypedefinition/${id}`);
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('he-IL', {
      style: 'currency',
      currency: 'ILS'
    }).format(amount);
  }
}

const billingTypeDefinitionService = new BillingTypeDefinitionService();

export default billingTypeDefinitionService;