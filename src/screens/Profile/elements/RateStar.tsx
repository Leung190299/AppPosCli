import { Text } from '@/src/components';
import HStack, { HStackProps } from '@/src/components/HStack';
import { Icon, StyleService, useStyleSheet } from '@ui-kitten/components';
import * as React from 'react';

interface IRateStarProps extends HStackProps {
  rate: string;
}

const RateStar = React.memo(({rate, ...rest}: IRateStarProps) => {
  const styles = useStyleSheet(themedStyles);
  return (
    <HStack justify="flex-start" itemsCenter {...rest}>
      <Icon pack="assets" name="award" style={styles.award} />
      <Text category="s2" status="warning">
        {rate}
      </Text>
    </HStack>
  );
});

export default RateStar;

const themedStyles = StyleService.create({
  award: {
    width: 16,
    height: 16,
  },
});
