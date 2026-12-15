ALTER TABLE `orders` DROP FOREIGN KEY `orders_user_id_fkey`;

ALTER TABLE `orders`
  MODIFY `user_id` INTEGER NULL;

ALTER TABLE `orders`
  ADD CONSTRAINT `orders_user_id_fkey`
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`)
  ON DELETE SET NULL ON UPDATE CASCADE;
