import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Droplet, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

interface DonationFormData {
  full_name: string;
  cpf: string;
  date_of_birth: string;
  phone: string;
  email?: string;
  address?: string;
  city?: string;
  state?: string;
  zip_code?: string;
  age_between_16_69: boolean;
  under_18_consent?: boolean;
  has_valid_id: boolean;
  weight_kg: number;
  weight_above_50: boolean;
  feeling_well: boolean;
  avoided_fatty_foods: boolean;
  slept_6_hours: boolean;
  last_donation_date?: string;
  gender?: string;
  recent_medical_procedure?: boolean;
  recent_vaccine?: boolean;
  recent_tattoo_piercing?: boolean;
  pregnant_or_breastfeeding?: boolean;
  transmissible_disease?: boolean;
  injectables_drugs?: boolean;
  risky_sexual_behavior?: boolean;
  recent_illness?: boolean;
  term_accepted: boolean;
  digital_signature?: string;
  signature_date?: string;
}

type FormStep = 'personal' | 'eligibility' | 'health' | 'procedures' | 'conditions' | 'term' | 'success';

export default function DonationForm() {
  const [currentStep, setCurrentStep] = useState<FormStep>('personal');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<Partial<DonationFormData>>({});
  const { register, watch, setValue, handleSubmit, formState: { errors } } = useForm<DonationFormData>();

  const API_URL = 'http://localhost:3001';

  const steps: FormStep[] = ['personal', 'eligibility', 'health', 'procedures', 'conditions', 'term', 'success'];
  const stepIndex = steps.indexOf(currentStep);
  const progress = ((stepIndex + 1) / steps.length) * 100;

  const handleNextStep = async (data: Partial<DonationFormData>) => {
    setFormData({ ...formData, ...data });
    const nextIndex = stepIndex + 1;
    if (nextIndex < steps.length) {
      setCurrentStep(steps[nextIndex]);
    }
  };

  const handlePreviousStep = () => {
    const prevIndex = stepIndex - 1;
    if (prevIndex >= 0) {
      setCurrentStep(steps[prevIndex]);
    }
  };

  const onSubmit = async (data: DonationFormData) => {
    try {
      setLoading(true);
      const completeData = { ...formData, ...data };

      const response = await fetch(`${API_URL}/api/donations/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(completeData),
      });

      const result = await response.json();

      if (!response.ok) {
        if (result.errors) {
          result.errors.forEach((err: string) => toast.error(err));
        } else {
          toast.error(result.message || 'Erro ao enviar formulário');
        }
        return;
      }

      setCurrentStep('success');
      toast.success('Formulário enviado com sucesso!');
    } catch (error) {
      console.error('Fetch error:', error);
      toast.error('Erro ao conectar com o servidor: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Droplet className="w-8 h-8 text-primary" fill="currentColor" />
            <h1 className="text-3xl font-bold text-foreground">Doação de Sangue</h1>
          </div>
          <p className="text-muted-foreground">Formulário de Pré-Triagem</p>
        </div>

        {/* Progress Bar */}
        {currentStep !== 'success' && (
          <div className="mb-8">
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-sm text-muted-foreground mt-2 text-center">
              Etapa {stepIndex + 1} de {steps.length - 1}
            </p>
          </div>
        )}

        {/* Form Steps */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Step 1: Personal Information */}
          {currentStep === 'personal' && (
            <Card className="p-6 border-l-4 border-l-primary">
              <h2 className="text-xl font-semibold text-foreground mb-6">Dados Pessoais</h2>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="full_name">Nome Completo *</Label>
                  <Input
                    id="full_name"
                    {...register('full_name', { required: 'Nome é obrigatório' })}
                    placeholder="João Silva"
                    className="mt-1"
                  />
                  {errors.full_name && <p className="text-destructive text-sm mt-1">{errors.full_name.message}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="cpf">CPF *</Label>
                    <Input
                      id="cpf"
                      {...register('cpf', { required: 'CPF é obrigatório' })}
                      placeholder="123.456.789-00"
                      className="mt-1"
                    />
                    {errors.cpf && <p className="text-destructive text-sm mt-1">{errors.cpf.message}</p>}
                  </div>
                  <div>
                    <Label htmlFor="date_of_birth">Data de Nascimento *</Label>
                    <Input
                      id="date_of_birth"
                      type="date"
                      {...register('date_of_birth', { required: 'Data de nascimento é obrigatória' })}
                      className="mt-1"
                    />
                    {errors.date_of_birth && <p className="text-destructive text-sm mt-1">{errors.date_of_birth.message}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="phone">Telefone *</Label>
                    <Input
                      id="phone"
                      {...register('phone', { required: 'Telefone é obrigatório' })}
                      placeholder="(11) 99999-9999"
                      className="mt-1"
                    />
                    {errors.phone && <p className="text-destructive text-sm mt-1">{errors.phone.message}</p>}
                  </div>
                  <div>
                    <Label htmlFor="email">Email (Opcional)</Label>
                    <Input
                      id="email"
                      type="email"
                      {...register('email')}
                      placeholder="seu@email.com"
                      className="mt-1"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="gender">Gênero *</Label>
                  <Select onValueChange={(value) => setValue('gender', value)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Selecione..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Masculino</SelectItem>
                      <SelectItem value="female">Feminino</SelectItem>
                      <SelectItem value="other">Outro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex gap-3 mt-8">
                <Button type="button" variant="outline" onClick={handlePreviousStep} disabled>
                  Anterior
                </Button>
                <Button
                  type="button"
                  onClick={() => handleNextStep(watch())}
                  className="ml-auto bg-primary hover:bg-primary/90"
                >
                  Próximo
                </Button>
              </div>
            </Card>
          )}

          {/* Step 2: Eligibility */}
          {currentStep === 'eligibility' && (
            <Card className="p-6 border-l-4 border-l-primary">
              <h2 className="text-xl font-semibold text-foreground mb-6">Elegibilidade</h2>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="weight_kg">Peso (kg) *</Label>
                  <Input
                    id="weight_kg"
                    type="number"
                    step="0.1"
                    {...register('weight_kg', { required: 'Peso é obrigatório', min: { value: 0, message: 'Peso deve ser positivo' } })}
                    placeholder="70"
                    className="mt-1"
                  />
                  {errors.weight_kg && <p className="text-destructive text-sm mt-1">{errors.weight_kg.message}</p>}
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="weight_above_50"
                      {...register('weight_above_50')}
                      onCheckedChange={(checked) => setValue('weight_above_50', checked as boolean)}
                    />
                    <Label htmlFor="weight_above_50" className="font-normal cursor-pointer">
                      Peso acima de 50 kg
                    </Label>
                  </div>

                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="age_between_16_69"
                      {...register('age_between_16_69')}
                      onCheckedChange={(checked) => setValue('age_between_16_69', checked as boolean)}
                    />
                    <Label htmlFor="age_between_16_69" className="font-normal cursor-pointer">
                      Tenho entre 16 e 69 anos
                    </Label>
                  </div>

                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="has_valid_id"
                      {...register('has_valid_id')}
                      onCheckedChange={(checked) => setValue('has_valid_id', checked as boolean)}
                    />
                    <Label htmlFor="has_valid_id" className="font-normal cursor-pointer">
                      Possuo documento de identificação válido com foto
                    </Label>
                  </div>

                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="under_18_consent"
                      {...register('under_18_consent')}
                      onCheckedChange={(checked) => setValue('under_18_consent', checked as boolean)}
                    />
                    <Label htmlFor="under_18_consent" className="font-normal cursor-pointer">
                      Se menor de 18 anos, tenho autorização dos responsáveis
                    </Label>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-8">
                <Button type="button" variant="outline" onClick={handlePreviousStep}>
                  Anterior
                </Button>
                <Button
                  type="button"
                  onClick={() => handleNextStep(watch())}
                  className="ml-auto bg-primary hover:bg-primary/90"
                >
                  Próximo
                </Button>
              </div>
            </Card>
          )}

          {/* Step 3: Health Status */}
          {currentStep === 'health' && (
            <Card className="p-6 border-l-4 border-l-primary">
              <h2 className="text-xl font-semibold text-foreground mb-6">Condições de Saúde</h2>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="feeling_well"
                    {...register('feeling_well')}
                    onCheckedChange={(checked) => setValue('feeling_well', checked as boolean)}
                  />
                  <Label htmlFor="feeling_well" className="font-normal cursor-pointer">
                    Estou me sentindo bem de saúde
                  </Label>
                </div>

                <div className="flex items-center gap-2">
                  <Checkbox
                    id="avoided_fatty_foods"
                    {...register('avoided_fatty_foods')}
                    onCheckedChange={(checked) => setValue('avoided_fatty_foods', checked as boolean)}
                  />
                  <Label htmlFor="avoided_fatty_foods" className="font-normal cursor-pointer">
                    Evitei alimentos gordurosos nas últimas 3-4 horas
                  </Label>
                </div>

                <div className="flex items-center gap-2">
                  <Checkbox
                    id="slept_6_hours"
                    {...register('slept_6_hours')}
                    onCheckedChange={(checked) => setValue('slept_6_hours', checked as boolean)}
                  />
                  <Label htmlFor="slept_6_hours" className="font-normal cursor-pointer">
                    Dormi pelo menos 6 horas nas últimas 24 horas
                  </Label>
                </div>
              </div>

              <div className="mt-6">
                <Label htmlFor="last_donation_date">Data da última doação (se houver)</Label>
                <Input
                  id="last_donation_date"
                  type="date"
                  {...register('last_donation_date')}
                  className="mt-1"
                />
              </div>

              <div className="flex gap-3 mt-8">
                <Button type="button" variant="outline" onClick={handlePreviousStep}>
                  Anterior
                </Button>
                <Button
                  type="button"
                  onClick={() => handleNextStep(watch())}
                  className="ml-auto bg-primary hover:bg-primary/90"
                >
                  Próximo
                </Button>
              </div>
            </Card>
          )}

          {/* Step 4: Recent Procedures */}
          {currentStep === 'procedures' && (
            <Card className="p-6 border-l-4 border-l-primary">
              <h2 className="text-xl font-semibold text-foreground mb-6">Procedimentos Recentes</h2>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="recent_medical_procedure"
                    {...register('recent_medical_procedure')}
                    onCheckedChange={(checked) => setValue('recent_medical_procedure', checked as boolean)}
                  />
                  <Label htmlFor="recent_medical_procedure" className="font-normal cursor-pointer">
                    Realizei procedimento médico ou cirúrgico recentemente
                  </Label>
                </div>

                <div className="flex items-center gap-2">
                  <Checkbox
                    id="recent_vaccine"
                    {...register('recent_vaccine')}
                    onCheckedChange={(checked) => setValue('recent_vaccine', checked as boolean)}
                  />
                  <Label htmlFor="recent_vaccine" className="font-normal cursor-pointer">
                    Recebi vacina nas últimas 48 horas
                  </Label>
                </div>

                <div className="flex items-center gap-2">
                  <Checkbox
                    id="recent_tattoo_piercing"
                    {...register('recent_tattoo_piercing')}
                    onCheckedChange={(checked) => setValue('recent_tattoo_piercing', checked as boolean)}
                  />
                  <Label htmlFor="recent_tattoo_piercing" className="font-normal cursor-pointer">
                    Fiz tatuagem ou piercing nos últimos 6 meses
                  </Label>
                </div>
              </div>

              <div className="flex gap-3 mt-8">
                <Button type="button" variant="outline" onClick={handlePreviousStep}>
                  Anterior
                </Button>
                <Button
                  type="button"
                  onClick={() => handleNextStep(watch())}
                  className="ml-auto bg-primary hover:bg-primary/90"
                >
                  Próximo
                </Button>
              </div>
            </Card>
          )}

          {/* Step 5: Health Conditions */}
          {currentStep === 'conditions' && (
            <Card className="p-6 border-l-4 border-l-primary">
              <h2 className="text-xl font-semibold text-foreground mb-6">Condições de Saúde</h2>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="transmissible_disease"
                    {...register('transmissible_disease')}
                    onCheckedChange={(checked) => setValue('transmissible_disease', checked as boolean)}
                  />
                  <Label htmlFor="transmissible_disease" className="font-normal cursor-pointer">
                    Fui diagnosticado com doença transmissível pelo sangue (hepatite, HIV, sífilis)
                  </Label>
                </div>

                <div className="flex items-center gap-2">
                  <Checkbox
                    id="pregnant_or_breastfeeding"
                    {...register('pregnant_or_breastfeeding')}
                    onCheckedChange={(checked) => setValue('pregnant_or_breastfeeding', checked as boolean)}
                  />
                  <Label htmlFor="pregnant_or_breastfeeding" className="font-normal cursor-pointer">
                    Estou grávida ou amamentando
                  </Label>
                </div>

                <div className="flex items-center gap-2">
                  <Checkbox
                    id="injectables_drugs"
                    {...register('injectables_drugs')}
                    onCheckedChange={(checked) => setValue('injectables_drugs', checked as boolean)}
                  />
                  <Label htmlFor="injectables_drugs" className="font-normal cursor-pointer">
                    Uso drogas injetáveis
                  </Label>
                </div>

                <div className="flex items-center gap-2">
                  <Checkbox
                    id="risky_sexual_behavior"
                    {...register('risky_sexual_behavior')}
                    onCheckedChange={(checked) => setValue('risky_sexual_behavior', checked as boolean)}
                  />
                  <Label htmlFor="risky_sexual_behavior" className="font-normal cursor-pointer">
                    Tive comportamento sexual de risco nos últimos 12 meses
                  </Label>
                </div>

                <div className="flex items-center gap-2">
                  <Checkbox
                    id="recent_illness"
                    {...register('recent_illness')}
                    onCheckedChange={(checked) => setValue('recent_illness', checked as boolean)}
                  />
                  <Label htmlFor="recent_illness" className="font-normal cursor-pointer">
                    Tive sintomas de doença recentemente (febre, tosse, diarreia)
                  </Label>
                </div>
              </div>

              <div className="flex gap-3 mt-8">
                <Button type="button" variant="outline" onClick={handlePreviousStep}>
                  Anterior
                </Button>
                <Button
                  type="button"
                  onClick={() => handleNextStep(watch())}
                  className="ml-auto bg-primary hover:bg-primary/90"
                >
                  Próximo
                </Button>
              </div>
            </Card>
          )}

          {/* Step 6: Term of Donation */}
          {currentStep === 'term' && (
            <Card className="p-6 border-l-4 border-l-primary">
              <h2 className="text-xl font-semibold text-foreground mb-6">Termo de Doação</h2>
              <div className="bg-secondary/50 rounded-lg p-4 mb-6 max-h-64 overflow-y-auto">
                <p className="text-sm text-foreground leading-relaxed">
                  Eu confirmo que todas as respostas acima são verdadeiras e autorizo a triagem de doação de sangue. Entendi que os critérios finais de elegibilidade serão avaliados pela equipe de saúde no momento da doação.
                  <br /><br />
                  Declaro estar ciente dos riscos e benefícios da doação de sangue e autorizo a coleta de meu sangue para fins de transfusão ou processamento.
                  <br /><br />
                  Compreendo que meu sangue será testado para doenças transmissíveis e que serei contatado caso algum resultado seja positivo.
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="term_accepted"
                    {...register('term_accepted', { required: 'Você deve aceitar o termo' })}
                    onCheckedChange={(checked) => setValue('term_accepted', checked as boolean)}
                  />
                  <Label htmlFor="term_accepted" className="font-normal cursor-pointer">
                    Aceito os termos acima *
                  </Label>
                </div>
                {errors.term_accepted && <p className="text-destructive text-sm">{errors.term_accepted.message}</p>}
              </div>

              <div className="flex gap-3 mt-8">
                <Button type="button" variant="outline" onClick={handlePreviousStep}>
                  Anterior
                </Button>
                <Button
                  type="submit"
                  disabled={loading}
                  className="ml-auto bg-primary hover:bg-primary/90"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Enviando...
                    </>
                  ) : (
                    'Enviar Formulário'
                  )}
                </Button>
              </div>
            </Card>
          )}

          {/* Success Message */}
          {currentStep === 'success' && (
            <Card className="p-8 border-l-4 border-l-accent text-center">
              <CheckCircle2 className="w-16 h-16 text-accent mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-foreground mb-2">Formulário Enviado!</h2>
              <p className="text-muted-foreground mb-6">
                Obrigado por sua disposição em ajudar! Você será contatado em breve para confirmar sua doação.
              </p>
              <Button
                type="button"
                onClick={() => window.location.reload()}
                className="bg-primary hover:bg-primary/90"
              >
                Enviar Outro Formulário
              </Button>
            </Card>
          )}
        </form>
      </div>
    </div>
  );
}
