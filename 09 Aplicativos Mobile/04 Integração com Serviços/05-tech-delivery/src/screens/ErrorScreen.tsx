import { EmptyState } from '../components/EmptyState';
import { ScreenContainer } from '../components/ScreenContainer';
import type { HomeStackScreenProps } from '../types';

export function ErrorScreen({ route, navigation }: HomeStackScreenProps<'Error'>) {
  const { message, checkoutData } = route.params;

  return (
    <ScreenContainer>
      <EmptyState
        tone="error"
        title="Pagamento nao concluido"
        description={message}
        primaryAction={{
          label: 'Tentar novamente',
          onPress: () => navigation.replace('Payment', { checkoutData }),
        }}
        secondaryAction={{
          label: 'Voltar para produtos',
          onPress: () => navigation.navigate('List'),
          variant: 'secondary',
        }}
      />
    </ScreenContainer>
  );
}
