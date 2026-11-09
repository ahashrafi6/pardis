-- Consultation requests only need a phone number and a short message,
-- so the name column becomes optional.
ALTER TABLE `leads` MODIFY `fullName` VARCHAR(191) NULL;
